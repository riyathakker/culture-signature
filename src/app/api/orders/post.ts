import { isIndianPincode, joinName } from "@/utils/helper";
import { AMOUNT_TOLERANCE } from "@/constants/constants";
import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { invalidateCatalog } from "@/lib/catalog";
import { sendOrderConfirmation } from "@/lib/email";
import { PaymentService } from "@/services/payment.service";
import { rateLimit, getClientIp } from "@/lib/rateLimit";
import { resolveOrderLines, isDiscountUsable, computeOrderTotals, type RequestedItem } from "@/lib/orderPricing";

import { translate } from "@/lib/translate";
// If a logged-in customer has no saved addresses yet, save the address they
// just ordered with and mark it as their default. Best-effort: never block the
// order if this fails.
async function saveFirstAddressAsDefault(userId: string | null, shippingAddress: any) {
  if (!userId || !shippingAddress) return;
  try {
    const existing = await prisma.address.count({ where: { userId, isDeleted: false } });
    if (existing > 0) return;
    await prisma.address.create({
      data: {
        userId,
        firstName: shippingAddress.firstName || null,
        lastName: shippingAddress.lastName || null,
        street: shippingAddress.street,
        city: shippingAddress.city,
        state: shippingAddress.state,
        zipCode: shippingAddress.zipCode || "",
        country: shippingAddress.country || "India",
        phone: shippingAddress.phone || null,
        isDefault: true,
      },
    });
  } catch (error) {
    console.error("[ORDERS_POST] failed to save default address", error);
  }
}

export default async function handler(req: NextRequest & { userId?: string; userEmail?: string }) {
  const userId = req.userId ?? null;
  const userEmail = req.userEmail ?? null;

  try {
    const { items, promoCode, shippingAddress, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      await req.json();

    if (!items?.length || !shippingAddress) {
      return NextResponse.json({ error: translate("api.missingOrderInformation") }, { status: 400 });
    }

    const isManualOrder = !razorpay_order_id && !razorpay_payment_id && !razorpay_signature;
    if (isManualOrder) {
      // Paid orders are exempt: the customer is already charged, and the signature check rejects fakes.
      const { allowed } = rateLimit(`orders:${getClientIp(req)}`, 10, 10 * 60 * 1000);
      if (!allowed) {
        return NextResponse.json({ error: translate("api.tooManyOrderAttemptsPleaseTry") }, { status: 429 });
      }

      // Paid orders are checked before payment, so a charged customer is never rejected here.
      if (!isIndianPincode(shippingAddress.zipCode)) {
        return NextResponse.json({ error: translate("shop.product.details.pincode.invalid") }, { status: 400 });
      }

      const requestedItems = items as RequestedItem[];
      const products = await prisma.product.findMany({
        where: { id: { in: requestedItems.map((i) => i.id) }, isDeleted: false },
      });
      const productMap = new Map(products.map((p) => [p.id, p]));

      const resolved = resolveOrderLines(requestedItems, productMap);
      if (!resolved.lines) {
        return NextResponse.json({ error: resolved.error }, { status: 400 });
      }
      const lines = resolved.lines;

      const discount = promoCode
        ? await prisma.discount.findFirst({ where: { code: promoCode, isDeleted: false } })
        : null;
      const discountUsable = discount && isDiscountUsable(discount) ? discount : null;
      const totals = computeOrderTotals(lines, discountUsable);

      const newOrderId = await prisma.$transaction(async (tx) => {
        const newOrder = await tx.order.create({
          data: {
            userId,
            totalPrice: totals.total,
            discountAmount: totals.discountAmount,
            promoCode: discountUsable ? promoCode : null,
            customerName: joinName(shippingAddress.firstName, shippingAddress.lastName),
            street: shippingAddress.street,
            city: shippingAddress.city,
            state: shippingAddress.state,
            zipCode: shippingAddress.zipCode,
            country: shippingAddress.country || "India",
            phone: shippingAddress.phone,
            status: "PENDING",
          },
        });

        await tx.orderItem.createMany({
          data: lines.map((line) => ({
            orderId: newOrder.id,
            productId: line.productId,
            quantity: line.quantity,
            price: line.unitPrice,
            color: line.color || null,
          })),
        });

        // The customer has committed to this order, so clear their cart. Promo
        // usage and stock are only applied when the admin confirms payment.
        if (userId) {
          await tx.cartItem.deleteMany({ where: { userId } });
        }

        return newOrder.id;
      });

      const order = await prisma.order.findUnique({
        where: { id: newOrderId },
        include: { items: { include: { product: true } } },
      });

      await saveFirstAddressAsDefault(userId, shippingAddress);

      return NextResponse.json(order);
    }

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: translate("api.paymentVerificationRequired") }, { status: 400 });
    }

    // Server-side truth: verify the Razorpay signature and confirm the payment
    // was captured - never trust a client-asserted paymentId/status. Any
    // failure here (bad signature, uncaptured payment, forged ids, API error)
    // is treated the same: reject.
    let verification: Awaited<ReturnType<typeof PaymentService.verifyPayment>>;
    try {
      verification = await PaymentService.verifyPayment({
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
      });
    } catch (verifyError) {
      console.error("[ORDERS_POST] verifyPayment failed", verifyError);
      return NextResponse.json({ error: translate("api.paymentCouldNotBeVerified") }, { status: 402 });
    }
    if (!verification.success) {
      return NextResponse.json({ error: translate("api.paymentCouldNotBeVerified") }, { status: 402 });
    }

    // Reject if this payment has already been used to create an order.
    const existingOrder = await prisma.order.findFirst({
      where: { OR: [{ paymentId: razorpay_payment_id }, { paymentOrderId: razorpay_order_id }] },
    });
    if (existingOrder) {
      return NextResponse.json({ error: translate("api.thisPaymentHasAlreadyBeenRecorded") }, { status: 409 });
    }

    const requestedItems = items as RequestedItem[];
    const products = await prisma.product.findMany({
      where: { id: { in: requestedItems.map((i) => i.id) }, isDeleted: false },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    const resolved = resolveOrderLines(requestedItems, productMap);
    if (!resolved.lines) {
      return NextResponse.json({ error: resolved.error }, { status: 400 });
    }
    const lines = resolved.lines;

    let discount = promoCode
      ? await prisma.discount.findFirst({ where: { code: promoCode, isDeleted: false } })
      : null;
    const discountUsable = discount && isDiscountUsable(discount) ? discount : null;

    const totals = computeOrderTotals(lines, discountUsable);

    // Cross-check what was actually charged via Razorpay against the
    // server-recomputed total - catches any tampering upstream of this call.
    if (
      typeof verification.amountPaid !== "number" ||
      Math.abs(verification.amountPaid - totals.total) > AMOUNT_TOLERANCE
    ) {
      console.error("[ORDERS_POST] amount mismatch", { razorpay_order_id, amountPaid: verification.amountPaid, expected: totals.total });
      return NextResponse.json({ error: translate("api.paymentAmountDoesNotMatchOrder") }, { status: 409 });
    }

    // Precompute stock mutations OUTSIDE the transaction (using the products
    // already fetched above) so the transaction only issues writes - no reads.
    // This keeps the interactive transaction well under its time budget.
    const stockOps = lines.map((line) => {
      if (line.color) {
        const p = productMap.get(line.productId);
        const colors = Array.isArray(p?.colors) ? [...(p!.colors as any[])] : [];
        const ci = colors.findIndex((c: any) => c?.name === line.color);
        if (ci >= 0 && colors[ci]?.stock != null) {
          colors[ci] = { ...colors[ci], stock: Math.max(0, Number(colors[ci].stock) - line.quantity) };
          return { productId: line.productId, data: { colors } };
        }
      }
      return { productId: line.productId, data: { stock: { decrement: line.quantity } } };
    });

    const newOrderId = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId,
          totalPrice: totals.total,
          discountAmount: totals.discountAmount,
          promoCode: discountUsable ? promoCode : null,
          customerName: joinName(shippingAddress.firstName, shippingAddress.lastName),
          street: shippingAddress.street,
          city: shippingAddress.city,
          state: shippingAddress.state,
          zipCode: shippingAddress.zipCode,
          country: shippingAddress.country || "India",
          phone: shippingAddress.phone,
          status: "PAID",
          paymentId: verification.paymentId,
          paymentOrderId: razorpay_order_id,
          paidAt: new Date(),
        },
      });

      await tx.orderItem.createMany({
        data: lines.map((line) => ({
          orderId: newOrder.id,
          productId: line.productId,
          quantity: line.quantity,
          price: line.unitPrice,
          color: line.color || null,
        })),
      });

      if (discountUsable) {
        const newUsedCount = discountUsable.usedCount + 1;
        const nowLimitReached = discountUsable.usageLimit && newUsedCount >= discountUsable.usageLimit;
        await tx.discount.update({
          where: { id: discountUsable.id },
          data: {
            usedCount: newUsedCount,
            status: nowLimitReached ? "EXPIRED" : "ACTIVE",
          },
        });
      }

      if (userId) {
        await tx.cartItem.deleteMany({ where: { userId } });
      }

      for (const op of stockOps) {
        await tx.product.update({ where: { id: op.productId }, data: op.data });
      }

      return newOrder.id;
    }, { timeout: 20000 });

    // Stock just changed - purge cached catalogue reads so listings reflect it immediately.
    invalidateCatalog();

    // Read the full order back after the transaction commits - heavy includes
    // don't belong inside the write transaction.
    const order = await prisma.order.findUnique({
      where: { id: newOrderId },
      include: { items: { include: { product: true } } },
    });

    await saveFirstAddressAsDefault(userId, shippingAddress);

    // Fire order-confirmation email to the customer (best-effort).
    if (order) {
      await sendOrderConfirmation(order, userEmail);
    }

    return NextResponse.json(order);
  } catch (error: any) {
    console.error("[ORDERS_POST]", error?.message || error);
    return NextResponse.json({ error: error?.message || "Internal server error" }, { status: 500 });
  }
}

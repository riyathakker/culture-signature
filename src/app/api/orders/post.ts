import { isIndianPincode, joinName } from "@/utils/helper";
import { NextResponse, after, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { PaymentService } from "@/services/payment.service";
import { rateLimit, getClientIp } from "@/lib/rateLimit";
import type { RequestedItem } from "@/lib/orderPricing";
import { pushNewOrder } from "@/lib/push";
import { priceCheckout, recordPaidOrder, saveFirstAddressAsDefault } from "@/lib/paidOrder";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userId?: string; userEmail?: string }) {
  const userId = req.userId ?? null;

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
      const priced = await priceCheckout(requestedItems, promoCode);
      if (!priced.lines) {
        return NextResponse.json({ error: priced.error }, { status: 400 });
      }
      const { lines } = priced;

      const newOrderId = await prisma.$transaction(async (tx) => {
        const newOrder = await tx.order.create({
          data: {
            userId,
            totalPrice: priced.totalPrice,
            discountAmount: priced.discountAmount,
            promoCode: priced.promoCode,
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
      if (order) after(() => pushNewOrder(order));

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

    const order = await recordPaidOrder({
      paymentId: razorpay_payment_id,
      paymentOrderId: razorpay_order_id,
      amountPaid: verification.amountPaid ?? NaN,
    });
    if (!order) {
      return NextResponse.json({ error: translate("api.paymentAmountDoesNotMatchOrder") }, { status: 409 });
    }

    return NextResponse.json(order);
  } catch (error: any) {
    console.error("[ORDERS_POST]", error?.message || error);
    return NextResponse.json({ error: error?.message || "Internal server error" }, { status: 500 });
  }
}

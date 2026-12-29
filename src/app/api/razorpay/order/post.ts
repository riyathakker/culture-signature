import { NextResponse, type NextRequest } from "next/server";
import { PaymentService } from "@/services/payment.service";
import { rateLimit, getClientIp } from "@/lib/rateLimit";
import { PAYMENT_ORDER_RATE_LIMIT, PAYMENT_ORDER_RATE_WINDOW_MS } from "@/constants/constants";
import prisma from "@/lib/prisma";
import { razorpayKeyId } from "@/lib/razorpay";
import { resolveOrderLines, isDiscountUsable, computeOrderTotals, type RequestedItem } from "@/lib/orderPricing";

import { translate } from "@/lib/translate";
import { isIndianPincode } from "@/utils/helper";

export default async function handler(req: NextRequest & { userId?: string; userEmail?: string }) {
  const { allowed } = rateLimit(`payment-order:${getClientIp(req)}`, PAYMENT_ORDER_RATE_LIMIT, PAYMENT_ORDER_RATE_WINDOW_MS);
  if (!allowed) {
    return NextResponse.json({ error: translate("api.tooManyOrderAttemptsPleaseTry") }, { status: 429 });
  }

  try {
    const { items, promoCode, customerName, customerEmail, customerPhone, zipCode } = await req.json();

    if (!customerPhone || !customerName || !customerEmail) {
      return NextResponse.json({ error: translate("api.customerDetailsAreRequired") }, { status: 400 });
    }

    if (!isIndianPincode(zipCode)) {
      return NextResponse.json({ error: translate("shop.product.details.pincode.invalid") }, { status: 400 });
    }

    const requestedItems = items as RequestedItem[];
    if (!requestedItems?.length) {
      return NextResponse.json({ error: translate("cart.page.emptyTitle") }, { status: 400 });
    }

    const products = await prisma.product.findMany({
      where: { id: { in: requestedItems.map((i) => i.id) }, isDeleted: false },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    const resolved = resolveOrderLines(requestedItems, productMap);
    if (!resolved.lines) {
      return NextResponse.json({ error: resolved.error }, { status: 400 });
    }

    let discount = null;
    if (promoCode) {
      const found = await prisma.discount.findFirst({ where: { code: promoCode, isDeleted: false } });
      if (found && isDiscountUsable(found)) discount = found;
    }

    const { total } = computeOrderTotals(resolved.lines, discount);
    if (total <= 0) {
      return NextResponse.json({ error: translate("api.invalidOrderAmount") }, { status: 400 });
    }

    const order = await PaymentService.createOrder(total, {
      id: req.userId,
      name: customerName,
      email: customerEmail || req.userEmail,
      phone: customerPhone,
    });

    return NextResponse.json({
      razorpay_order_id: order.id,
      amount: order.amount, // paise, for the checkout widget
      currency: order.currency,
      key_id: razorpayKeyId,
    });
  } catch (error: any) {
    // The Razorpay SDK throws a plain { statusCode, error: { description } }
    // object (not an Error), so error.message is always undefined here.
    const description = error?.error?.description || error?.message;
    console.error("[RAZORPAY_ORDER]", JSON.stringify(error));
    return NextResponse.json(
      { error: description || "Failed to create payment order" },
      { status: 500 }
    );
  }
}

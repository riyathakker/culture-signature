import { NextResponse, type NextRequest } from "next/server";
import { PaymentService } from "@/services/payment.service";
import { rateLimit, getClientIp } from "@/lib/rateLimit";
import { PAYMENT_ORDER_RATE_LIMIT, PAYMENT_ORDER_RATE_WINDOW_MS } from "@/constants/constants";
import { razorpayKeyId } from "@/lib/razorpay";
import type { RequestedItem } from "@/lib/orderPricing";
import { priceCheckout, saveCheckoutDraft } from "@/lib/paidOrder";

import { ServiceUnavailableError } from "@/lib/circuitBreaker";
import { translate } from "@/lib/translate";
import { isIndianPincode } from "@/utils/helper";

export default async function handler(req: NextRequest & { userId?: string; userEmail?: string }) {
  const { allowed } = rateLimit(`payment-order:${getClientIp(req)}`, PAYMENT_ORDER_RATE_LIMIT, PAYMENT_ORDER_RATE_WINDOW_MS);
  if (!allowed) {
    return NextResponse.json({ error: translate("api.tooManyOrderAttemptsPleaseTry") }, { status: 429 });
  }

  try {
    const { items, promoCode, customerName, customerEmail, customerPhone, shippingAddress } = await req.json();

    if (!customerPhone || !customerName || !customerEmail) {
      return NextResponse.json({ error: translate("api.customerDetailsAreRequired") }, { status: 400 });
    }

    if (!isIndianPincode(shippingAddress?.zipCode)) {
      return NextResponse.json({ error: translate("shop.product.details.pincode.invalid") }, { status: 400 });
    }

    const requestedItems = items as RequestedItem[];
    if (!requestedItems?.length) {
      return NextResponse.json({ error: translate("cart.page.emptyTitle") }, { status: 400 });
    }

    const priced = await priceCheckout(requestedItems, promoCode);
    if (!priced.lines) {
      return NextResponse.json({ error: priced.error }, { status: 400 });
    }
    if (priced.totalPrice <= 0) {
      return NextResponse.json({ error: translate("api.invalidOrderAmount") }, { status: 400 });
    }

    const order = await PaymentService.createOrder(priced.totalPrice, {
      id: req.userId,
      name: customerName,
      email: customerEmail || req.userEmail,
      phone: customerPhone,
    });

    const holdError = await saveCheckoutDraft({
      paymentOrderId: order.id,
      userId: req.userId ?? null,
      lines: priced.lines,
      shippingAddress,
      promoCode: priced.promoCode,
      discountAmount: priced.discountAmount,
      totalPrice: priced.totalPrice,
    });
    if (holdError) {
      return NextResponse.json({ error: holdError }, { status: 409 });
    }

    return NextResponse.json({
      razorpay_order_id: order.id,
      amount: order.amount, // paise, for the checkout widget
      currency: order.currency,
      key_id: razorpayKeyId,
    });
  } catch (error: any) {
    if (error instanceof ServiceUnavailableError) {
      console.error("[RAZORPAY_ORDER]", error.message);
      return NextResponse.json({ error: translate("api.paymentsBusy") }, { status: 503 });
    }
    // Razorpay errors keep their message in error.error.description.
    const description = error?.error?.description || error?.message;
    console.error("[RAZORPAY_ORDER]", JSON.stringify(error));
    return NextResponse.json(
      { error: description || "Failed to create payment order" },
      { status: 500 }
    );
  }
}

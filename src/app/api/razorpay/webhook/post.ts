import { NextResponse, type NextRequest } from "next/server";
import { verifyRazorpayWebhook } from "@/lib/razorpay";
import { recordPaidOrder } from "@/lib/paidOrder";
import { PAYMENT_CAPTURED_EVENTS } from "@/constants/constants";
import { translate } from "@/lib/translate";

export default async function handler(req: NextRequest) {
  const body = await req.text();
  if (!verifyRazorpayWebhook(body, req.headers.get("x-razorpay-signature"))) {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const event = JSON.parse(body);
    const payment = event.payload?.payment?.entity;
    if (!PAYMENT_CAPTURED_EVENTS.includes(event.event) || !payment?.order_id) {
      return NextResponse.json({ received: true });
    }

    const order = await recordPaidOrder({
      paymentId: payment.id,
      paymentOrderId: payment.order_id,
      amountPaid: Number(payment.amount) / 100,
    });
    if (!order) {
      // Retrying cannot fix these, so accept the event and leave a trace for follow-up.
      console.error("[RAZORPAY_WEBHOOK] payment without an order", { paymentId: payment.id });
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    // A 500 makes Razorpay send the event again later.
    console.error("[RAZORPAY_WEBHOOK]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

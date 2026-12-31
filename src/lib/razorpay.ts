import Razorpay from "razorpay";
import { createHmac, timingSafeEqual } from "crypto";
import { SERVICE_TIMEOUT_MS } from "@/constants/constants";
import { withBreaker, withTimeout } from "@/lib/circuitBreaker";

const keyId = process.env.RAZOR_PAY_API_KEY;
const keySecret = process.env.RAZOR_PAY_SECRET;
const webhookSecret = process.env.RAZOR_PAY_WEBHOOK_SECRET;

if (!keyId || !keySecret) {
  console.warn("[razorpay] RAZOR_PAY_API_KEY / RAZOR_PAY_SECRET are not set");
}

export const razorpayKeyId = keyId ?? "";

const razorpay = new Razorpay({
  key_id: keyId ?? "",
  key_secret: keySecret ?? "",
});

// Requests Razorpay rejects (4xx) don't mean it is down.
const isOutage = (error: unknown) => ((error as { statusCode?: number } | null)?.statusCode ?? 500) >= 500;

const callRazorpay = <T>(run: () => Promise<T>) =>
  withBreaker("Razorpay", () => withTimeout(run(), SERVICE_TIMEOUT_MS, "Razorpay"), isOutage);

interface RazorpayOrder {
  id: string;
  amount: number; // in paise
  currency: string;
  status: string;
}

export async function createRazorpayOrder(params: {
  amount: number; // rupees
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrder> {
  const order = await callRazorpay(() => razorpay.orders.create({
    amount: Math.round(params.amount * 100), // Razorpay expects the smallest unit (paise)
    currency: params.currency ?? "INR",
    receipt: params.receipt,
    notes: params.notes,
  }));
  return order as unknown as RazorpayOrder;
}

export async function fetchRazorpayPayment(paymentId: string): Promise<any> {
  return withTimeout(razorpay.payments.fetch(paymentId), SERVICE_TIMEOUT_MS, "Razorpay");
}

/** Checks that the payment reply really came from Razorpay. */
export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  if (!keySecret) return false;
  return matchesHmac(`${params.orderId}|${params.paymentId}`, keySecret, params.signature);
}

export function verifyRazorpayWebhook(body: string, signature: string | null): boolean {
  return !!webhookSecret && matchesHmac(body, webhookSecret, signature);
}

function matchesHmac(payload: string, secret: string, signature: string | null): boolean {
  const a = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const b = Buffer.from(signature || "");
  return a.length === b.length && timingSafeEqual(a, b);
}

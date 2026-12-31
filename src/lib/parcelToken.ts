import { createHmac, timingSafeEqual } from "crypto";

const sign = (orderId: string) => {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(`parcel:${orderId}`).digest("base64url");
};

/** Lets a customer answer from the email without signing in. */
export const createParcelToken = (orderId: string) => `${orderId}.${sign(orderId)}`;

/** Returns the order id, or null if the link was changed. */
export function readParcelToken(token: unknown): string | null {
  if (typeof token !== "string") return null;
  const [orderId, signature] = token.split(".");
  if (!orderId || !signature) return null;
  const a = Buffer.from(signature);
  const b = Buffer.from(sign(orderId));
  return a.length === b.length && timingSafeEqual(a, b) ? orderId : null;
}

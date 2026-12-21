import { createHash, randomInt, timingSafeEqual } from "crypto";

export function generateOtp(): string {
  // 6-digit numeric code, zero-padded.
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashOtp(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

export function verifyOtpHash(code: string, hash: string): boolean {
  const a = Buffer.from(hashOtp(code));
  const b = Buffer.from(hash || "");
  return a.length === b.length && timingSafeEqual(a, b);
}

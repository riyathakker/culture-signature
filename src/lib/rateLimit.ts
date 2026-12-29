import { TRUSTED_PROXY_COUNT } from "@/constants/constants";

// In-memory fixed-window limiter. Each server instance counts separately, so on
// Vercel these limits are best-effort: they reset on cold starts and aren't shared.

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

// Periodically drop expired buckets so this map doesn't grow unbounded.
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (now > bucket.resetAt) buckets.delete(key);
  }
}, 5 * 60 * 1000);
cleanupTimer.unref?.();

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: limit - 1, resetAt };
  }

  if (bucket.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: bucket.resetAt };
  }

  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count, resetAt: bucket.resetAt };
}

/**
 * Proxies append the address they saw to x-forwarded-for, so only the last
 * TRUSTED_PROXY_COUNT entries are reliable; anything before them is client-supplied.
 */
export function getClientIp(req: Request): string {
  const chain = (req.headers.get("x-forwarded-for") ?? "").split(",").map((ip) => ip.trim()).filter(Boolean);
  if (chain.length) return chain[Math.max(0, chain.length - TRUSTED_PROXY_COUNT)];
  return req.headers.get("x-real-ip") || "unknown";
}

import { FRESHNESS_TTL_MS, API_RATE_WINDOW_MS, API_RATE_LIMIT_READ, API_RATE_LIMIT_WRITE } from "@/constants/constants";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { rateLimit, getClientIp } from "@/lib/rateLimit";
import { NextResponse, type NextRequest } from "next/server";

import { translate } from "@/lib/translate";
const freshnessCache = new Map<string, { ok: boolean; role: string | null; checkedAt: number }>();

async function isSessionFresh(userId: string, sessionRole: string | undefined): Promise<boolean> {
  const now = Date.now();
  const cached = freshnessCache.get(userId);
  if (cached && now - cached.checkedAt < FRESHNESS_TTL_MS) {
    return cached.ok && cached.role === (sessionRole ?? null);
  }
  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { isDeleted: true, role: true },
  });
  const ok = !!dbUser && !dbUser.isDeleted;
  freshnessCache.set(userId, { ok, role: dbUser?.role ?? null, checkedAt: now });
  return ok && dbUser!.role === (sessionRole ?? null);
}

interface RateLimitOverride {
  bucket: string;
  limit: number;
}

export default function apiHandler(
  handler: (req: NextRequest & { userEmail?: string; userId?: string }, context?: any) => Promise<Response>,
  rateLimitOverride?: RateLimitOverride
) {
  return async (req: NextRequest, context?: any) => {
    try {
      // Throttle before any auth/DB work so abusive clients and bots are cheap to reject.
      const isRead = req.method === "GET" || req.method === "HEAD";
      const { bucket, limit } = rateLimitOverride ?? {
        bucket: isRead ? "r" : "w",
        limit: isRead ? API_RATE_LIMIT_READ : API_RATE_LIMIT_WRITE,
      };
      const { allowed, resetAt } = rateLimit(`api:${bucket}:${getClientIp(req)}`, limit, API_RATE_WINDOW_MS);
      if (!allowed) {
        return NextResponse.json(
          { success: false, error: translate("api.tooManyRequestsPleaseTryAgain") },
          { status: 429, headers: { "Retry-After": String(Math.max(1, Math.ceil((resetAt - Date.now()) / 1000))) } }
        );
      }

      const session = await auth();
      const extendedReq = req as NextRequest & { userEmail?: string; userId?: string };

      const sessionUserId = (session?.user as any)?.id as string | undefined;
      if (sessionUserId) {
        // The JWT bakes in role/identity at sign-in time and can outlive a
        // revoked, demoted, or soft-deleted account. Re-validate against the DB
        // (cached for 60s) so revocation takes effect promptly without a query
        // on every request.
        const fresh = await isSessionFresh(sessionUserId, (session?.user as any)?.role);
        if (!fresh) {
          freshnessCache.delete(sessionUserId);
          return NextResponse.json({ success: false, error: translate("api.unauthorized") }, { status: 401 });
        }

        extendedReq.userId = sessionUserId;
        if (session?.user?.email) extendedReq.userEmail = session.user.email;
      }

      return await handler(extendedReq, context);
    } catch (error) {
      console.error("API Error:", error);
      return NextResponse.json({ success: false, error: translate("api.internalServerError2") }, { status: 500 });
    }
  };
}

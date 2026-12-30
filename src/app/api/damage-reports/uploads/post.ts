import { NextResponse, type NextRequest } from "next/server";
import { checkDamageEligibility } from "@/lib/damageEligibility";
import { createUploadTicket } from "@/lib/damageUpload";
import { rateLimit } from "@/lib/rateLimit";
import { DAMAGE_REPORT_MAX_PHOTOS, DAMAGE_REPORT_RATE_WINDOW_MS, DAMAGE_UPLOAD_RATE_LIMIT } from "@/constants/constants";
import { translate } from "@/lib/translate";

// Photos go straight from the browser to Cloudinary: Vercel rejects request bodies over 4.5 MB.
export default async function handler(req: NextRequest & { userId?: string }) {
  const userId = req.userId;
  if (!userId) return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });

  const { allowed } = rateLimit(`damage-upload:${userId}`, DAMAGE_UPLOAD_RATE_LIMIT, DAMAGE_REPORT_RATE_WINDOW_MS);
  if (!allowed) return NextResponse.json({ error: translate("api.damageTooManyReports") }, { status: 429 });

  const { orderId, productId, count } = await req.json();
  if (!Number.isInteger(count) || count < 1) {
    return NextResponse.json({ error: translate("api.damagePhotosRequired") }, { status: 400 });
  }
  if (count > DAMAGE_REPORT_MAX_PHOTOS) {
    return NextResponse.json({ error: translate("api.damageTooManyPhotos", { max: DAMAGE_REPORT_MAX_PHOTOS }) }, { status: 400 });
  }

  const eligibility = await checkDamageEligibility(userId, orderId, productId);
  if ("error" in eligibility) return NextResponse.json({ error: eligibility.error }, { status: eligibility.status });

  return NextResponse.json(Array.from({ length: count }, () => createUploadTicket(userId)));
}

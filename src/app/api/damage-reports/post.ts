import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";
import { analyzeDamagePhoto } from "@/lib/damagePhoto";
import { checkDamageEligibility } from "@/lib/damageEligibility";
import { downloadUpload, isOwnUpload } from "@/lib/damageUpload";
import { sendDamageReport } from "@/lib/email";
import {
  DAMAGE_FLAGS,
  DAMAGE_REPORT_DESCRIPTION_MAX_LENGTH,
  DAMAGE_REPORT_MAX_PHOTOS,
  DAMAGE_REPORT_RATE_LIMIT,
  DAMAGE_REPORT_RATE_WINDOW_MS,
} from "@/constants/constants";
import { translate } from "@/lib/translate";

const fail = (key: string, status: number, params?: Record<string, string | number>) =>
  NextResponse.json({ error: translate(key, params) }, { status });

export default async function handler(req: NextRequest & { userId?: string }) {
  const userId = req.userId;
  if (!userId) return fail("api.unauthorized", 401);

  const { allowed } = rateLimit(`damage:${userId}`, DAMAGE_REPORT_RATE_LIMIT, DAMAGE_REPORT_RATE_WINDOW_MS);
  if (!allowed) return fail("api.damageTooManyReports", 429);

  try {
    const body = await req.json();
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const photoIds: unknown[] = Array.isArray(body.photoIds) ? [...new Set(body.photoIds)] : [];

    if (!description) return fail("api.damageDescriptionRequired", 400);
    if (description.length > DAMAGE_REPORT_DESCRIPTION_MAX_LENGTH) {
      return fail("api.damageDescriptionTooLong", 400, { max: DAMAGE_REPORT_DESCRIPTION_MAX_LENGTH });
    }
    if (photoIds.length === 0) return fail("api.damagePhotosRequired", 400);
    if (photoIds.length > DAMAGE_REPORT_MAX_PHOTOS) return fail("api.damageTooManyPhotos", 400, { max: DAMAGE_REPORT_MAX_PHOTOS });

    const ownIds = photoIds.filter((id) => isOwnUpload(userId, id));
    if (ownIds.length < photoIds.length) return fail("api.damageInvalidPhoto", 400);

    const eligibility = await checkDamageEligibility(userId, body.orderId, body.productId);
    if ("error" in eligibility) return NextResponse.json({ error: eligibility.error }, { status: eligibility.status });
    const { order, orderId, productId } = eligibility;

    const uploads = (await Promise.all(ownIds.map(downloadUpload))).filter((u) => u !== null);
    if (uploads.length < ownIds.length) return fail("api.damageInvalidPhoto", 400);

    const analyses = await Promise.all(uploads.map((u) => analyzeDamagePhoto(u.buffer)));
    if (analyses.some((a) => a === null)) return fail("api.damageInvalidPhoto", 400);

    const photos = analyses as NonNullable<(typeof analyses)[number]>[];
    const hashes = photos.map((a) => a.hash);
    const flags = new Set(photos.flatMap((a) => a.flags));
    if (new Set(hashes).size < hashes.length || (await prisma.damageReport.count({ where: { imageHashes: { hasSome: hashes } } })) > 0) {
      flags.add(DAMAGE_FLAGS.DUPLICATE_IMAGE);
    }

    const images = uploads.map((u) => u.url);

    const report = await prisma.damageReport.create({
      data: { userId, orderId, productId, description, images, imageHashes: hashes, flags: [...flags] },
      include: { product: { select: { name: true } } },
    });

    await sendDamageReport({
      id: report.id,
      orderId,
      productName: report.product.name,
      customerName: order.user?.name || order.customerName,
      customerEmail: order.user?.email ?? null,
      description,
      images,
      flags: [...flags],
    });

    return NextResponse.json({ id: report.id }, { status: 201 });
  } catch (e) {
    console.error("[/api/damage-reports]", e);
    return fail("api.damageFailed", 500);
  }
}

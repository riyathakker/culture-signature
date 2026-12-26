import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";
import { rateLimit } from "@/lib/rateLimit";
import { analyzeDamagePhoto } from "@/lib/damagePhoto";
import { sendDamageReport } from "@/lib/email";
import {
  DAMAGE_FLAGS,
  DAMAGE_PHOTO_ALLOWED_TYPES,
  DAMAGE_REPORT_DESCRIPTION_MAX_LENGTH,
  DAMAGE_REPORT_MAX_PHOTOS,
  DAMAGE_REPORT_RATE_LIMIT,
  DAMAGE_REPORT_RATE_WINDOW_MS,
  DAMAGE_REPORT_WINDOW_DAYS,
  UPLOAD_MAX_FILE_BYTES,
} from "@/constants/constants";
import { translate } from "@/lib/translate";

const fail = (key: string, status: number, params?: Record<string, string | number>) =>
  NextResponse.json({ error: translate(key, params) }, { status });

function uploadPhoto(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: "culture-signature/damage-reports", resource_type: "image" }, (error, result) => {
        if (error || !result) reject(error);
        else resolve(result.secure_url);
      })
      .end(buffer);
  });
}

export default async function handler(req: NextRequest & { userId?: string }) {
  const userId = req.userId;
  if (!userId) return fail("api.unauthorized", 401);

  const { allowed } = rateLimit(`damage:${userId}`, DAMAGE_REPORT_RATE_LIMIT, DAMAGE_REPORT_RATE_WINDOW_MS);
  if (!allowed) return fail("api.damageTooManyReports", 429);

  try {
    const form = await req.formData();
    const orderId = String(form.get("orderId") ?? "");
    const productId = String(form.get("productId") ?? "");
    const description = String(form.get("description") ?? "").trim();
    const files = form.getAll("images").filter((f): f is File => f instanceof File);

    if (!orderId || !productId) return fail("api.damageOrderNotEligible", 400);
    if (!description) return fail("api.damageDescriptionRequired", 400);
    if (description.length > DAMAGE_REPORT_DESCRIPTION_MAX_LENGTH) {
      return fail("api.damageDescriptionTooLong", 400, { max: DAMAGE_REPORT_DESCRIPTION_MAX_LENGTH });
    }
    if (files.length === 0) return fail("api.damagePhotosRequired", 400);
    if (files.length > DAMAGE_REPORT_MAX_PHOTOS) return fail("api.damageTooManyPhotos", 400, { max: DAMAGE_REPORT_MAX_PHOTOS });
    if (files.some((f) => !DAMAGE_PHOTO_ALLOWED_TYPES.has(f.type))) return fail("api.damageInvalidPhoto", 400);
    if (files.some((f) => f.size > UPLOAD_MAX_FILE_BYTES)) return fail("api.damagePhotoTooLarge", 400);

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId, isDeleted: false, status: "DELIVERED", items: { some: { productId, isDeleted: false } } },
      select: { deliveredAt: true, updatedAt: true, customerName: true, user: { select: { name: true, email: true } } },
    });
    const deliveredAt = order ? (order.deliveredAt ?? order.updatedAt) : null;
    if (!order || !deliveredAt || Date.now() - deliveredAt.getTime() > DAMAGE_REPORT_WINDOW_DAYS * 24 * 60 * 60 * 1000) {
      return fail("api.damageOrderNotEligible", 400, { days: DAMAGE_REPORT_WINDOW_DAYS });
    }

    const existing = await prisma.damageReport.findFirst({ where: { orderId, productId, userId, isDeleted: false, status: { not: "REJECTED" } } });
    if (existing) return fail("api.damageAlreadyReported", 409);

    const buffers = await Promise.all(files.map(async (f) => Buffer.from(await f.arrayBuffer())));
    const analyses = await Promise.all(buffers.map((b) => analyzeDamagePhoto(b)));
    if (analyses.some((a) => a === null)) return fail("api.damageInvalidPhoto", 400);

    const photos = analyses as NonNullable<(typeof analyses)[number]>[];
    const hashes = photos.map((a) => a.hash);
    const flags = new Set(photos.flatMap((a) => a.flags));
    if (new Set(hashes).size < hashes.length || (await prisma.damageReport.count({ where: { imageHashes: { hasSome: hashes } } })) > 0) {
      flags.add(DAMAGE_FLAGS.DUPLICATE_IMAGE);
    }

    const images = await Promise.all(buffers.map(uploadPhoto));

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

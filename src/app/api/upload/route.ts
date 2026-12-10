import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import crypto from "crypto";
import { auth } from "@/auth";

import { translate } from "@/lib/translate";
// Simple in-memory cache for upload deduplication
const uploadCache = new Map<string, string>();

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);
const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8MB

export async function POST(req: Request) {
  const session = await auth();
  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: translate("api.noFileUploaded") }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: translate("api.onlyJpegPngWebpGifOr") }, { status: 400 });
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: translate("api.fileExceedsThe8mbSizeLimit") }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Calculate hash to check for duplicates
    const hash = crypto.createHash("md5").update(buffer).digest("hex");
    if (uploadCache.has(hash)) {
      return NextResponse.json({ url: uploadCache.get(hash), cached: true });
    }

    // Upload to Cloudinary using a promise to handle the stream
    const uploadResponse = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder: "culture-signature/products",
          resource_type: "image",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(buffer);
    });

    const url = (uploadResponse as any).secure_url;
    uploadCache.set(hash, url);

    return NextResponse.json({ url });
  } catch (error) {
    console.error("[UPLOAD_POST]", error);
    return NextResponse.json({ error: translate("api.cloudinaryUploadFailed") }, { status: 500 });
  }
}

function extractPublicId(url: string): string | null {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
  return match ? match[1] : null;
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const { url } = await req.json();
    if (!url || typeof url !== "string" || !url.includes("res.cloudinary.com")) {
      return NextResponse.json({ error: translate("api.invalidCloudinaryUrl") }, { status: 400 });
    }

    const publicId = extractPublicId(url);
    if (!publicId) {
      return NextResponse.json({ error: translate("api.couldNotResolvePublicId") }, { status: 400 });
    }

    await cloudinary.uploader.destroy(publicId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[UPLOAD_DELETE]", error);
    return NextResponse.json({ error: translate("api.cloudinaryDeleteFailed") }, { status: 500 });
  }
}

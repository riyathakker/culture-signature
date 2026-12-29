import { UPLOAD_ALLOWED_TYPES, UPLOAD_MAX_FILE_BYTES } from "@/constants/constants";
import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import crypto from "crypto";
import { auth } from "@/auth";

import { translate } from "@/lib/translate";
// Simple in-memory cache for upload deduplication
const uploadCache = new Map<string, string>();

export default async function handler(req: Request) {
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

    if (!UPLOAD_ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: translate("api.onlyJpegPngWebpGifOr") }, { status: 400 });
    }

    if (file.size > UPLOAD_MAX_FILE_BYTES) {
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

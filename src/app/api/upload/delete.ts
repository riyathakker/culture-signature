import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { auth } from "@/auth";

import { translate } from "@/lib/translate";
function extractPublicId(url: string): string | null {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
  return match ? match[1] : null;
}

export default async function handler(req: Request) {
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

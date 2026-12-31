import crypto from "crypto";
import cloudinary from "@/lib/cloudinary";
import { SERVICE_TIMEOUT_MS, UPLOAD_MAX_FILE_BYTES } from "@/constants/constants";
import type { DamageUploadTicket } from "@/types";

const ROOT_FOLDER = "culture-signature/damage-reports/";
const userFolder = (userId: string) => `${ROOT_FOLDER}${userId}/`;

export function createUploadTicket(userId: string): DamageUploadTicket {
  const { cloud_name, api_key, api_secret } = cloudinary.config();
  const params = {
    allowed_formats: "jpg,png,webp,heic,heif",
    overwrite: "false",
    public_id: `${userFolder(userId)}${crypto.randomUUID()}`,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  return {
    url: `https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`,
    publicId: params.public_id,
    fields: { ...params, api_key: String(api_key), signature: cloudinary.utils.api_sign_request(params, api_secret!) },
  };
}

export function isOwnUpload(userId: string, publicId: unknown): publicId is string {
  const folder = userFolder(userId);
  return typeof publicId === "string" && publicId.startsWith(folder) && /^[0-9a-f-]{36}$/.test(publicId.slice(folder.length));
}

/** Reads the untouched original back from Cloudinary, or null if it is missing or too large. */
export async function downloadUpload(publicId: string): Promise<{ url: string; buffer: Buffer } | null> {
  const url = cloudinary.url(publicId, { secure: true, analytics: false });
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(SERVICE_TIMEOUT_MS) });
  if (!res.ok || Number(res.headers.get("content-length") ?? 0) > UPLOAD_MAX_FILE_BYTES) return null;
  const buffer = Buffer.from(await res.arrayBuffer());
  return buffer.length > UPLOAD_MAX_FILE_BYTES ? null : { url, buffer };
}

/** Deletes damage photos from Cloudinary and returns the URLs that could not be deleted. */
export async function deleteUploads(urls: string[]): Promise<string[]> {
  const results = await Promise.all(
    urls.map(async (url) => {
      const publicId = url.match(/\/upload\/(?:v\d+\/)?([^.?]+)/)?.[1];
      if (!publicId?.startsWith(ROOT_FOLDER)) return url;
      try {
        const { result } = await cloudinary.uploader.destroy(publicId, { invalidate: true });
        return result === "ok" || result === "not found" ? null : url;
      } catch (error) {
        console.error("[damage photo delete]", publicId, error);
        return url;
      }
    })
  );
  return results.filter((url) => url !== null);
}

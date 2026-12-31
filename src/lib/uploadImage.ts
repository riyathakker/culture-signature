import { UPLOAD_TIMEOUT_MS } from "@/constants/constants";
import { request } from "@/lib/request";

// Vercel rejects request bodies over 4.5 MB, so larger photos are resized first.
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_DIMENSION = 2400;

async function shrink(blob: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(blob);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Failed to resize image"))), "image/jpeg", 0.88)
  );
}

export async function uploadImage(blob: Blob): Promise<string> {
  const body = new FormData();
  body.append("file", blob.size > MAX_UPLOAD_BYTES ? await shrink(blob) : blob, "image.jpg");
  const response = await request("/api/upload", { method: "POST", body, timeoutMs: UPLOAD_TIMEOUT_MS });
  if (!response.ok) throw new Error("Upload failed");
  return (await response.json()).url;
}

export async function deleteUploadedImage(url: string): Promise<void> {
  if (!url.includes("res.cloudinary.com")) return;
  await request("/api/upload", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
}

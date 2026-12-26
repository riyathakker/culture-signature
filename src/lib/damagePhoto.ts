import crypto from "crypto";
import exifr from "exifr";
import sharp from "sharp";
import {
  DAMAGE_EDITING_SOFTWARE_RE,
  DAMAGE_FLAGS,
  DAMAGE_PHOTO_MAX_AGE_MS,
  DAMAGE_PHOTO_MIN_DIMENSION,
} from "@/constants/constants";

export interface PhotoAnalysis {
  hash: string;
  flags: string[];
}

// No check here can prove a photo is real. We flag what a genuine, just-taken
// camera photo normally has (camera make/model, a fresh timestamp, no editor tag)
// and leave the final call to an admin.
export async function analyzeDamagePhoto(buffer: Buffer): Promise<PhotoAnalysis | null> {
  const hash = crypto.createHash("sha256").update(buffer).digest("hex");
  const flags: string[] = [];

  try {
    const meta = await sharp(buffer).metadata();
    if (Math.min(meta.width ?? 0, meta.height ?? 0) < DAMAGE_PHOTO_MIN_DIMENSION) flags.push(DAMAGE_FLAGS.LOW_RESOLUTION);
  } catch {
    // sharp may not decode HEIC; the EXIF read below still validates the file.
  }

  let exif: Record<string, unknown> | undefined;
  try {
    exif = await exifr.parse(buffer, ["Make", "Model", "Software", "DateTimeOriginal", "CreateDate"]);
  } catch {
    return null;
  }

  if (!exif?.Make && !exif?.Model) flags.push(DAMAGE_FLAGS.NO_CAMERA_INFO);

  const taken = exif?.DateTimeOriginal ?? exif?.CreateDate;
  const takenMs = taken instanceof Date ? taken.getTime() : NaN;
  if (!Number.isFinite(takenMs) || Math.abs(Date.now() - takenMs) > DAMAGE_PHOTO_MAX_AGE_MS) flags.push(DAMAGE_FLAGS.OLD_PHOTO);

  if (typeof exif?.Software === "string" && DAMAGE_EDITING_SOFTWARE_RE.test(exif.Software)) flags.push(DAMAGE_FLAGS.EDITING_SOFTWARE);

  return { hash, flags };
}

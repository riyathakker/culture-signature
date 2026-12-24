import { createHash, randomBytes } from "crypto";
import { SITE_URL } from "@/constants/constants";

/** 256 bits of randomness - unguessable, so the link itself is the proof of inbox access. */
export function generateResetToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Only this hash is stored, so a database leak can't be used to reset passwords. */
export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Where the reset form was requested from: the sign-in dialog, or the full /login page. */
export type ResetSource = "dialog" | "page";

/** The link reopens the same surface the user asked from. */
export function buildResetUrl(token: string, source: ResetSource): string {
  const t = encodeURIComponent(token);
  return source === "page"
    ? `${SITE_URL}/login?view=reset-password&token=${t}`
    : `${SITE_URL}/?reset=${t}`;
}

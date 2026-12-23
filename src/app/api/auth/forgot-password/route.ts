import { PASSWORD_RESET_GENERIC_MESSAGE, PASSWORD_RESET_TTL_MS } from "@/constants/constants";
import { NextResponse, after } from "next/server";
import prisma from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import { buildResetUrl, generateResetToken, hashResetToken } from "@/lib/passwordReset";
import { rateLimit, getClientIp } from "@/lib/rateLimit";
import { translate } from "@/lib/translate";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!rateLimit(`pwreset-ip:${ip}`, 8, 15 * 60 * 1000).allowed) {
    return NextResponse.json({ error: translate("api.tooManyResetRequests") }, { status: 429 });
  }

  try {
    const { email, source } = await req.json();
    if (!email || typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: translate("api.aValidEmailIsRequired") }, { status: 400 });
    }
    const normalizedEmail = email.trim().toLowerCase();

    // Cap per email so a victim's inbox can't be flooded. Over the cap we still
    // answer generically - the response never depends on the account.
    const withinEmailLimit = rateLimit(`pwreset-email:${normalizedEmail}`, 3, 15 * 60 * 1000).allowed;

    const user = withinEmailLimit
      ? await prisma.user.findUnique({ where: { email: normalizedEmail } })
      : null;

    if (user && !user.isDeleted) {
      const token = generateResetToken();
      // One live link per user: a new request invalidates any earlier one.
      await prisma.$transaction([
        prisma.passwordResetToken.deleteMany({ where: { userId: user.id } }),
        prisma.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash: hashResetToken(token),
            expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
          },
        }),
      ]);
      // Send after responding so response time doesn't reveal whether the account exists.
      after(() => sendPasswordResetEmail(user.email, buildResetUrl(token, source === "page" ? "page" : "dialog"), user.name));
    }

    return NextResponse.json({ message: PASSWORD_RESET_GENERIC_MESSAGE });
  } catch (error) {
    console.error("[FORGOT_PASSWORD]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

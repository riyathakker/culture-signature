import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/constants/constants";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { hashResetToken } from "@/lib/passwordReset";
import { rateLimit, getClientIp } from "@/lib/rateLimit";
import { translate } from "@/lib/translate";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!rateLimit(`pwreset-confirm:${ip}`, 10, 15 * 60 * 1000).allowed) {
    return NextResponse.json({ message: translate("api.tooManyResetRequests") }, { status: 429 });
  }

  try {
    const { token, password } = await req.json();

    if (!token || typeof token !== "string") {
      return NextResponse.json({ message: translate("api.resetLinkInvalidOrExpired") }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
      return NextResponse.json(
        { message: translate("api.passwordLength", { min: String(MIN_PASSWORD_LENGTH), max: String(MAX_PASSWORD_LENGTH) }) },
        { status: 400 }
      );
    }

    const tokenHash = hashResetToken(token);
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: { select: { id: true, isDeleted: true } } },
    });
    if (!record || record.expiresAt < new Date() || record.user.isDeleted) {
      return NextResponse.json({ message: translate("api.resetLinkInvalidOrExpired") }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Consume the token atomically: if two requests race, only one deletes the row
    // and gets to change the password. Any other outstanding links die with it.
    const consumed = await prisma.$transaction(async (tx) => {
      const { count } = await tx.passwordResetToken.deleteMany({ where: { tokenHash } });
      if (count !== 1) return false;
      await tx.user.update({ where: { id: record.userId }, data: { password: hashedPassword } });
      await tx.passwordResetToken.deleteMany({ where: { userId: record.userId } });
      return true;
    });
    if (!consumed) {
      return NextResponse.json({ message: translate("api.resetLinkInvalidOrExpired") }, { status: 400 });
    }

    return NextResponse.json({ message: translate("api.passwordUpdated") });
  } catch (error) {
    console.error("[RESET_PASSWORD]", error);
    return NextResponse.json({ message: translate("api.internalServerError") }, { status: 500 });
  }
}

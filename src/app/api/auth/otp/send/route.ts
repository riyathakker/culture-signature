import { OTP_SEND_GENERIC_MESSAGE, OTP_TTL_MS } from "@/constants/constants";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendOtpEmail } from "@/lib/email";
import { generateOtp, hashOtp } from "@/lib/otp";
import { rateLimit, getClientIp } from "@/lib/rateLimit";

import { translate } from "@/lib/translate";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  // Cap by IP and by email to curb spamming a victim's inbox.
  if (!rateLimit(`otp-send-ip:${ip}`, 8, 15 * 60 * 1000).allowed) {
    return NextResponse.json({ error: translate("api.tooManyRequestsPleaseTryAgain") }, { status: 429 });
  }

  try {
    const { email } = await req.json();
    if (!email || typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: translate("api.aValidEmailIsRequired") }, { status: 400 });
    }
    const normalizedEmail = email.trim().toLowerCase();

    if (!rateLimit(`otp-send-email:${normalizedEmail}`, 5, 15 * 60 * 1000).allowed) {
      return NextResponse.json({ error: translate("api.tooManyCodesRequestedPleaseTry") }, { status: 429 });
    }

    // Don't issue codes for emails that already have an account.
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return NextResponse.json({ message: OTP_SEND_GENERIC_MESSAGE });
    }

    const code = generateOtp();
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await prisma.emailOtp.upsert({
      where: { email: normalizedEmail },
      update: { codeHash: hashOtp(code), expiresAt, attempts: 0 },
      create: { email: normalizedEmail, codeHash: hashOtp(code), expiresAt },
    });

    const sent = await sendOtpEmail(normalizedEmail, code);
    if (!sent) {
      // Don't leave the user waiting for a code that never arrives.
      return NextResponse.json(
        { error: translate("api.weCouldnTSendTheVerification") },
        { status: 502 }
      );
    }

    return NextResponse.json({ message: OTP_SEND_GENERIC_MESSAGE });
  } catch (error) {
    console.error("[OTP_SEND]", error);
    return NextResponse.json({ error: translate("api.failedToSendVerificationCode") }, { status: 500 });
  }
}

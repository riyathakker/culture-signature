import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { sendContactInquiry } from "@/lib/email";
import {
  CONTACT_MESSAGE_MAX_LENGTH,
  CONTACT_NAME_MAX_LENGTH,
  CONTACT_RATE_LIMIT,
  CONTACT_RATE_WINDOW_MS,
  CONTACT_SUBJECT_MAX_LENGTH,
  EMAIL_RE,
} from "@/constants/constants";
import { rateLimit, getClientIp } from "@/lib/rateLimit";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest) {
  const ip = getClientIp(req);
  const { allowed, resetAt } = rateLimit(`contact:${ip}`, CONTACT_RATE_LIMIT, CONTACT_RATE_WINDOW_MS);
  if (!allowed) {
    return NextResponse.json(
      { error: translate("api.tooManyContactRequests") },
      { status: 429, headers: { "Retry-After": String(Math.max(1, Math.ceil((resetAt - Date.now()) / 1000))) } }
    );
  }

  try {
    const { name, email, subject, message } = await req.json();

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json({ error: translate("api.nameEmailAndMessageAreRequired") }, { status: 400 });
    }

    if (!EMAIL_RE.test(email.trim())) {
      return NextResponse.json({ error: translate("common.invalidEmail") }, { status: 400 });
    }

    if (
      message.trim().length > CONTACT_MESSAGE_MAX_LENGTH ||
      name.trim().length > CONTACT_NAME_MAX_LENGTH ||
      (subject?.trim().length ?? 0) > CONTACT_SUBJECT_MAX_LENGTH
    ) {
      return NextResponse.json({ error: translate("api.messageTooLong", { max: CONTACT_MESSAGE_MAX_LENGTH }) }, { status: 400 });
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        name: name.trim(),
        email: email.trim(),
        subject: subject?.trim() || null,
        message: message.trim(),
      },
    });

    await sendContactInquiry(inquiry);

    return NextResponse.json({ id: inquiry.id }, { status: 201 });
  } catch (e) {
    console.error("[/api/contact]", e);
    return NextResponse.json({ error: translate("api.failedToSubmitInquiry") }, { status: 500 });
  }
}

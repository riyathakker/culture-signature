import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { sendContactInquiry } from "@/lib/email";
import { rateLimit, getClientIp } from "@/lib/rateLimit";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest) {
  const ip = getClientIp(req);
  const { allowed } = rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!allowed) {
    return NextResponse.json({ error: translate("api.tooManyRequestsPleaseTryAgain") }, { status: 429 });
  }

  try {
    const { name, email, subject, message } = await req.json();

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json({ error: translate("api.nameEmailAndMessageAreRequired") }, { status: 400 });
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

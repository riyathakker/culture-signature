import { EMAIL_RE } from "@/constants/constants";
import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";

import { translate } from "@/lib/translate";

export default async function handler(req: NextRequest) {
  try {
    const { email } = await req.json();
    const value = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!EMAIL_RE.test(value)) {
      return NextResponse.json({ error: translate("common.invalidEmail") }, { status: 400 });
    }

    // Already subscribed → idempotent, don't re-send.
    const existing = await prisma.notifySubscriber.findUnique({ where: { email: value } });
    if (existing && !existing.isDeleted) {
      return NextResponse.json({ ok: true, alreadySubscribed: true }, { status: 200 });
    }

    // The coupon is sent at launch, not now.
    await prisma.notifySubscriber.upsert({
      where: { email: value },
      update: { isDeleted: false },
      create: { email: value },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error("[/api/notify]", e);
    return NextResponse.json({ error: translate("api.failedToSubscribePleaseTryAgain") }, { status: 500 });
  }
}

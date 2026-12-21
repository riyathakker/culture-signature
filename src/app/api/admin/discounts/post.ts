import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string; userId?: string }) {
  const session = await auth();

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { code, type, value, usageLimit, expiryDate, status } = body;

    if (!code || !type || value === undefined) {
      return NextResponse.json({ error: translate("api.missingRequiredFields") }, { status: 400 });
    }

    // Check if code already exists
    const existing = await prisma.discount.findFirst({
      where: { code, isDeleted: false }
    });

    if (existing) {
      return NextResponse.json({ error: translate("api.couponCodeAlreadyExists") }, { status: 400 });
    }

    const discount = await prisma.discount.create({
      data: {
        code,
        type,
        value: parseFloat(value),
        usageLimit: usageLimit ? parseInt(usageLimit) : null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        status: status || "ACTIVE",
      },
    });

    return NextResponse.json(discount);
  } catch (error) {
    console.error("[DISCOUNTS_POST]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

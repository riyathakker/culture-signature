import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string; userId?: string }, context: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await context.params;

    const discount = await prisma.discount.findFirst({
      where: { 
        code: code.toUpperCase(),
        isDeleted: false
      }
    });

    if (!discount) {
      return NextResponse.json({ error: translate("api.invalidPromotionalCode") }, { status: 404 });
    }

    // Check expiry
    if (discount.expiryDate && new Date(discount.expiryDate) < new Date()) {
      return NextResponse.json({ error: translate("api.thisPromotionalCodeHasExpired") }, { status: 400 });
    }

    // Check usage limit
    if (discount.usageLimit && discount.usedCount >= discount.usageLimit) {
      return NextResponse.json({ error: translate("api.invalidPromotionalCode") }, { status: 400 });
    }

    // Check status
    if (discount.status !== "ACTIVE") {
      return NextResponse.json({ error: translate("api.invalidPromotionalCode") }, { status: 400 });
    }

    return NextResponse.json(discount);
  } catch (error) {
    console.error("[PROMO_GET]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

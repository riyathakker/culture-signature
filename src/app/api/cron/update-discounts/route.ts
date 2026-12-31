import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isCronAuthorized } from "@/lib/cronAuth";
import { translate } from "@/lib/translate";

export async function GET(req: Request) {
  if (!isCronAuthorized(req)) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const now = new Date();

    // 1. Update discounts where expiryDate has passed
    const expiredByDate = await prisma.discount.updateMany({
      where: {
        status: "ACTIVE",
        expiryDate: {
          lt: now,
        },
        isDeleted: false,
      },
      data: {
        status: "EXPIRED",
      },
    });

    // 2. Update discounts where usage limit has been reached
    const usageReachedDiscounts = await prisma.discount.findMany({
      where: {
        status: "ACTIVE",
        usageLimit: { not: null },
        isDeleted: false,
      },
      select: { id: true, usedCount: true, usageLimit: true }
    });

    const idsToExpire = usageReachedDiscounts
      .filter(d => d.usageLimit && d.usedCount >= d.usageLimit)
      .map(d => d.id);

    if (idsToExpire.length > 0) {
      await prisma.discount.updateMany({
        where: { id: { in: idsToExpire } },
        data: { status: "EXPIRED" }
      });
    }

    return NextResponse.json({
      success: true,
      expiredByDate: expiredByDate.count,
      expiredByUsage: idsToExpire.length,
    });
  } catch (error) {
    console.error("[CRON_DISCOUNTS]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

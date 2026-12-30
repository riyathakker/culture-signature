import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userId?: string }) {
  if (!req.userId) {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: {
        orders: { orderBy: { createdAt: "desc" }, take: 1 },
        wishlist: { select: { id: true } },
      },
    });

    if (!user) return NextResponse.json({ error: translate("api.userNotFound") }, { status: 404 });

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      orderCount: await prisma.order.count({ where: { userId: user.id } }),
      wishlistCount: user.wishlist.length,
      latestOrder: user.orders[0] ?? null,
    });
  } catch (error) {
    console.error("[ACCOUNT_GET]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

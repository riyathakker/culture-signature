import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { translate } from "@/lib/translate";

export default async function handler(req: NextRequest & { userId?: string }) {
  if (!req.userId) {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  const reports = await prisma.damageReport.findMany({
    where: { userId: req.userId, isDeleted: false },
    select: { id: true, orderId: true, productId: true, status: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(reports);
}

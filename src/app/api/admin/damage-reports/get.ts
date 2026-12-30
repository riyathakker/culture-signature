import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { translate } from "@/lib/translate";

export default async function handler() {
  const session = await auth();
  if (!session || (session.user as { role?: string }).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  const reports = await prisma.damageReport.findMany({
    where: { isDeleted: false },
    include: {
      user: { select: { name: true, email: true, mobileNo: true } },
      product: { select: { name: true } },
      order: { select: { deliveredAt: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(reports);
}

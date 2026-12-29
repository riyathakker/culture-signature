import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

import { translate } from "@/lib/translate";
export default async function handler() {
  const session = await auth();
  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }
  try {
    const exhibitions = await prisma.exhibition.findMany({
      where: { isDeleted: false },
      orderBy: { date: "asc" },
    });
    return NextResponse.json(exhibitions);
  } catch {
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

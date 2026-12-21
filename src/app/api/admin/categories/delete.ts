import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { invalidateCatalog } from "@/lib/catalog";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string; userId?: string }) {
  const session = await auth();

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: translate("api.idIsRequired") }, { status: 400 });

    await prisma.category.update({
      where: { id },
      data: { isDeleted: true },
    });
    invalidateCatalog();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

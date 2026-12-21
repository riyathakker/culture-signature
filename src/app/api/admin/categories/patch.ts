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
    const { id, name, status, image } = await req.json();
    const category = await prisma.category.update({
      where: { id },
      data: { name, status, ...(image !== undefined && { image: image || null }) },
    });
    invalidateCatalog();
    return NextResponse.json(category);
  } catch {
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string; userId?: string }) {
  const userId = req.userId;

  if (!userId) {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ error: translate("api.idIsRequired") }, { status: 400 });

    // Scoped by userId; a non-match (wrong owner or missing id) throws
    // P2025 → 404 rather than a generic 500.
    await prisma.address.update({
      where: { id, userId },
      data: { isDeleted: true }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error?.code === "P2025") {
      return NextResponse.json({ error: translate("api.addressNotFound") }, { status: 404 });
    }
    console.error("[ADDRESS_DELETE]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

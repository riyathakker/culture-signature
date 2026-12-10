import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string; userId?: string }) {
  const userId = req.userId;

  if (!userId) {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const addresses = await prisma.address.findMany({
      where: {
        userId: userId,
        isDeleted: false
      },
      orderBy: { isDefault: "desc" }
    });

    return NextResponse.json(addresses);
  } catch (error) {
    console.error("[ADDRESS_GET]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

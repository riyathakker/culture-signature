import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string; userId?: string }, context: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const { code, type, value, usageLimit, expiryDate, status } = body;

    const discount = await prisma.discount.update({
      where: { id },
      data: {
        code,
        type,
        value: value ? parseFloat(value) : undefined,
        usageLimit: usageLimit ? parseInt(usageLimit) : null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        status,
      },
    });

    return NextResponse.json(discount);
  } catch (error) {
    console.error("[DISCOUNT_PATCH]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

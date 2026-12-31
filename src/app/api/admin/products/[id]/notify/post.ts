import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { pushNewArrival } from "@/lib/push";
import { translate } from "@/lib/translate";

export default async function handler(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if ((session?.user as { role?: string } | undefined)?.role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  const { id } = await context.params;
  const product = await prisma.product.findFirst({
    where: { id, isDeleted: false },
    select: { id: true, name: true, price: true, discount: true, images: true },
  });
  if (!product) return NextResponse.json({ error: translate("api.productNotFound") }, { status: 404 });

  return NextResponse.json({ sent: await pushNewArrival(product) });
}

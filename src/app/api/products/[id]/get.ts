import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";

import { translate } from "@/lib/translate";
export default async function handler(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const product = await prisma.product.findFirst({
      where: { id, isDeleted: false },
      include: { category: true },
    });

    if (!product) {
      return NextResponse.json({ error: translate("api.productNotFound") }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("[PUBLIC_PRODUCT_GET]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { resolveVariant } from "@/lib/colorVariant";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string }) {
  const userEmail = req.userEmail;
  if (!userEmail) {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  const { productId, quantity, color } = await req.json();
  if (!Number.isInteger(quantity) || quantity < 1) {
    return NextResponse.json({ error: translate("api.invalidQuantity") }, { status: 400 });
  }
  const selectedColor = color || "";

  const user = await prisma.user.findUnique({
    where: { email: userEmail }
  });

  if (!user) return NextResponse.json({ error: translate("api.userNotFound") }, { status: 404 });

  const product = await prisma.product.findUnique({
    where: { id: productId }
  });

  if (!product) return NextResponse.json({ error: translate("api.productNotFound") }, { status: 404 });

  const { stock } = resolveVariant(product as any, selectedColor);

  if (quantity > stock) {
    return NextResponse.json({
      error: `Only ${stock} ${stock === 1 ? "item" : "items"} available in stock.`,
      currentStock: stock
    }, { status: 400 });
  }

  const cartItem = await prisma.cartItem.update({
    where: {
      userId_productId_color: {
        userId: user.id,
        productId: productId,
        color: selectedColor
      }
    },
    data: {
      quantity
    }
  });

  return NextResponse.json(cartItem);
}

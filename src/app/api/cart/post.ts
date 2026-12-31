import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { resolveVariant } from "@/lib/colorVariant";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string }) {
  const userEmail = req.userEmail;
  if (!userEmail) {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  const { productId, quantity = 1, color } = await req.json();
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

  if (stock <= 0) {
    return NextResponse.json({
      error: translate("api.thisItemIsOutOfStock"),
      currentStock: 0
    }, { status: 400 });
  }

  const existingCartItem = await prisma.cartItem.findUnique({
    where: { userId_productId_color: { userId: user.id, productId, color: selectedColor } }
  });

  // Never let the bag hold more than the stock.
  const desiredQuantity = (existingCartItem?.quantity || 0) + quantity;
  const newQuantity = Math.min(desiredQuantity, stock);

  const cartItem = await prisma.cartItem.upsert({
    where: {
      userId_productId_color: {
        userId: user.id,
        productId: productId,
        color: selectedColor
      }
    },
    update: {
      quantity: newQuantity
    },
    create: {
      userId: user.id,
      productId: productId,
      color: selectedColor,
      quantity: newQuantity
    }
  });

  return NextResponse.json(cartItem);
}

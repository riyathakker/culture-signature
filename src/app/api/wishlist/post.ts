import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string }) {
  const userEmail = req.userEmail;
  if (!userEmail) {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  const { productId } = await req.json();
  if (!productId || typeof productId !== "string") {
    return NextResponse.json({ error: translate("api.productIsRequired") }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { email: userEmail }
  });

  if (!user) return NextResponse.json({ error: translate("api.userNotFound") }, { status: 404 });

  const wishlistItem = await prisma.wishlistItem.upsert({
    where: {
      userId_productId: {
        userId: user.id,
        productId: productId
      }
    },
    update: {},
    create: {
      userId: user.id,
      productId: productId
    }
  });

  return NextResponse.json(wishlistItem);
}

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

  await prisma.wishlistItem.deleteMany({
    where: { userId: user.id, productId },
  });

  return NextResponse.json({ success: true });
}

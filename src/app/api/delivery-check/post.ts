import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { saveDeliveryAnswer } from "@/lib/deliveryCheck";
import { readParcelToken } from "@/lib/parcelToken";
import { translate } from "@/lib/translate";

export default async function handler(req: NextRequest & { userId?: string }) {
  const { orderId, token, received } = await req.json();
  if (typeof orderId !== "string" || typeof received !== "boolean") {
    return NextResponse.json({ error: translate("parcel.saveFailed") }, { status: 400 });
  }

  // Allowed with the link from the email, or when signed in as the buyer.
  const allowed =
    readParcelToken(token) === orderId ||
    (!!req.userId && !!(await prisma.order.findFirst({ where: { id: orderId, userId: req.userId, isDeleted: false }, select: { id: true } })));
  const answer = allowed ? await saveDeliveryAnswer(orderId, received) : null;
  if (!answer) return NextResponse.json({ error: translate("account.orders.notFound") }, { status: 404 });

  // Cancelled or not shipped yet, so there is nothing to confirm.
  if (answer.status !== "DELIVERED" && answer.status !== "SHIPPED") {
    return NextResponse.json({ error: translate("parcel.notShipped") }, { status: 409 });
  }
  return NextResponse.json(answer);
}

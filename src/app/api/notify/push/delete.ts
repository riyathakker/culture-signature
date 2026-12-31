import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { translate } from "@/lib/translate";

const OFF = {
  orders: { orderAlerts: false, userId: null },
  "new-arrivals": { newArrivals: false },
} as const;

export default async function handler(req: NextRequest) {
  const { endpoint, topic } = await req.json().catch(() => ({}));
  const off = Object.hasOwn(OFF, topic) ? OFF[topic as keyof typeof OFF] : null;
  if (typeof endpoint !== "string" || !off) {
    return NextResponse.json({ error: translate("push.error") }, { status: 400 });
  }

  await prisma.pushSubscription.updateMany({ where: { endpoint }, data: off });
  await prisma.pushSubscription.deleteMany({
    where: { endpoint, orderAlerts: false, newArrivals: false, productIds: { isEmpty: true } },
  });
  return NextResponse.json({ ok: true });
}

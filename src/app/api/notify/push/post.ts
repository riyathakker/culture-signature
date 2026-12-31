import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { translate } from "@/lib/translate";
import { PUSH_HOSTS, PUSH_MAX_PRODUCTS } from "@/constants/constants";

const isText = (v: unknown, max: number): v is string => typeof v === "string" && v.length > 0 && v.length <= max;

function isPushEndpoint(value: unknown): value is string {
  if (!isText(value, 1000)) return false;
  try {
    const { protocol, hostname, port } = new URL(value);
    return protocol === "https:" && !port && PUSH_HOSTS.some((h) => hostname === h || hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

const badRequest = () => NextResponse.json({ error: translate("push.error") }, { status: 400 });

export default async function handler(req: NextRequest & { userId?: string }) {
  const { subscription, topic, productId } = await req.json().catch(() => ({}));
  const endpoint = subscription?.endpoint;
  const p256dh = subscription?.keys?.p256dh;
  const authKey = subscription?.keys?.auth;
  if (!isPushEndpoint(endpoint) || !isText(p256dh, 200) || !isText(authKey, 100)) return badRequest();

  const keys = { p256dh, auth: authKey };

  if (topic === "orders") {
    const session = await auth();
    if (!req.userId || (session?.user as { role?: string } | undefined)?.role !== "ADMIN") {
      return NextResponse.json({ error: translate("api.unauthorized") }, { status: 403 });
    }
    const wanted = { ...keys, orderAlerts: true, userId: req.userId };
    await prisma.pushSubscription.upsert({ where: { endpoint }, update: wanted, create: { endpoint, ...wanted } });
  } else if (topic === "new-arrivals") {
    const wanted = { ...keys, newArrivals: true };
    await prisma.pushSubscription.upsert({ where: { endpoint }, update: wanted, create: { endpoint, ...wanted } });
  } else if (topic === "product" && isText(productId, 50)) {
    const [product, device] = await Promise.all([
      prisma.product.findFirst({ where: { id: productId, isDeleted: false }, select: { id: true } }),
      prisma.pushSubscription.findUnique({ where: { endpoint }, select: { productIds: true } }),
    ]);
    if (!product) return NextResponse.json({ error: translate("api.productNotFound") }, { status: 404 });
    const productIds = [...new Set([...(device?.productIds ?? []), productId])].slice(-PUSH_MAX_PRODUCTS);
    const wanted = { ...keys, productIds };
    await prisma.pushSubscription.upsert({ where: { endpoint }, update: wanted, create: { endpoint, ...wanted } });
  } else {
    return badRequest();
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

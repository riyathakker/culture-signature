import { sendNotification, WebPushError } from "web-push";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { optimizeImage } from "@/lib/imageUrl";
import { translate } from "@/lib/translate";
import { formatPrice } from "@/utils/helper";
import { ROUTES } from "@/constants/routes";
import { CONTACT_EMAIL, PUSH_BATCH_SIZE, PUSH_BODY_MAX_LENGTH, PUSH_IMAGE_WIDTH, PUSH_TTL_SECONDS, SERVICE_TIMEOUT_MS } from "@/constants/constants";

const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY } = process.env;

/** Null until both keys are set, which keeps every notification button hidden. */
export const pushPublicKey = VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY ? VAPID_PUBLIC_KEY : null;

interface PushMessage {
  title: string;
  body: string;
  url: string;
  tag: string;
  image?: string;
}

interface PushProduct {
  id: string;
  name: string;
  price: number;
  discount: number | null;
  images: string[];
}

interface PushOrder {
  id: string;
  status: string;
  totalPrice: number;
  customerName: string | null;
  phone: string | null;
  street: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  items: { quantity: number; color: string | null; product: { name: string; images: string[] } }[];
}

const gone = (error: unknown) => error instanceof WebPushError && (error.statusCode === 404 || error.statusCode === 410);

/** Sends to every matching device and forgets the ones that no longer exist. Returns who got it. */
async function sendPush(where: Prisma.PushSubscriptionWhereInput, message: PushMessage): Promise<string[]> {
  if (!pushPublicKey || !VAPID_PRIVATE_KEY) return [];

  const devices = await prisma.pushSubscription.findMany({ where, select: { id: true, endpoint: true, p256dh: true, auth: true } });
  const payload = JSON.stringify({ ...message, body: message.body.slice(0, PUSH_BODY_MAX_LENGTH) });
  const options = {
    TTL: PUSH_TTL_SECONDS,
    urgency: "high" as const,
    timeout: SERVICE_TIMEOUT_MS,
    vapidDetails: { subject: `mailto:${CONTACT_EMAIL}`, publicKey: pushPublicKey, privateKey: VAPID_PRIVATE_KEY },
  };

  const sent: string[] = [];
  const expired: string[] = [];
  for (let i = 0; i < devices.length; i += PUSH_BATCH_SIZE) {
    await Promise.all(
      devices.slice(i, i + PUSH_BATCH_SIZE).map(async ({ id, endpoint, p256dh, auth }) => {
        try {
          await sendNotification({ endpoint, keys: { p256dh, auth } }, payload, options);
          sent.push(id);
        } catch (error) {
          if (gone(error)) expired.push(id);
          else console.error("[PUSH] send failed", error instanceof WebPushError ? error.statusCode : error);
        }
      })
    );
  }
  if (expired.length) await prisma.pushSubscription.deleteMany({ where: { id: { in: expired } } });
  return sent;
}

const productMessage = (product: PushProduct, title: string): PushMessage => ({
  title,
  body: `${product.name} · ${formatPrice(product.price - (product.discount || 0))}`,
  url: `/product/${product.id}`,
  tag: `product-${product.id}`,
  image: product.images[0] && optimizeImage(product.images[0], PUSH_IMAGE_WIDTH),
});

const ORDER_TITLES: Record<string, string> = { PAID: "push.paidOrder", CANCELLED: "push.refundOrder" };

export async function pushNewOrder(order: PushOrder) {
  try {
    const items = order.items
      .map((i) => `${i.product.name}${i.color ? ` (${i.color})` : ""} × ${i.quantity}`)
      .join(", ");
    const customer = [order.customerName, order.phone].filter(Boolean).join(", ");
    const address = [order.street, order.city, order.state, order.zipCode].filter(Boolean).join(", ");
    await sendPush(
      { orderAlerts: true, user: { role: "ADMIN", isDeleted: false } },
      {
        title: translate(ORDER_TITLES[order.status] ?? "push.whatsappOrder", { amount: formatPrice(order.totalPrice) }),
        body: [items, customer, address].filter(Boolean).join("\n"),
        url: ROUTES.ADMIN.ORDERS,
        tag: `order-${order.id}`,
      }
    );
  } catch (error) {
    console.error("[PUSH] new order", error);
  }
}

export async function pushBackInStock(product: PushProduct) {
  try {
    const sent = await sendPush({ productIds: { has: product.id } }, productMessage(product, translate("push.backInStock")));
    if (!sent.length) return;
    // Each request is answered once, like the email.
    await prisma.$executeRaw`UPDATE "PushSubscription" SET "productIds" = array_remove("productIds", ${product.id}) WHERE "id" = ANY(${sent})`;
  } catch (error) {
    console.error("[PUSH] back in stock", error);
  }
}

/** Tells everyone who asked about new pieces. Returns how many devices got it. */
export async function pushNewArrival(product: PushProduct): Promise<number> {
  return (await sendPush({ newArrivals: true }, productMessage(product, translate("push.newArrival")))).length;
}

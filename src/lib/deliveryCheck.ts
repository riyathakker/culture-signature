import { DELIVERY_CHECK_AFTER_DAYS, DELIVERY_CHECK_BATCH_SIZE, DELIVERY_CHECK_MAX_DAYS } from "@/constants/constants";
import prisma from "@/lib/prisma";
import { sendDeliveryCheck, sendNotReceivedAlert } from "@/lib/email";
import { sendDeliveredEmail } from "@/lib/invoice";
import { createParcelToken } from "@/lib/parcelToken";

const DAY_MS = 24 * 60 * 60 * 1000;
const include = { user: { select: { email: true } }, items: { include: { product: true } } } as const;

/** Saves the customer's answer. Only the first "yes" or "not yet" sends an email. */
export async function saveDeliveryAnswer(orderId: string, received: boolean) {
  const { count } = await prisma.order.updateMany({
    where: { id: orderId, isDeleted: false, status: "SHIPPED", ...(received ? {} : { notReceivedAt: null }) },
    data: received ? { status: "DELIVERED", deliveredAt: new Date() } : { notReceivedAt: new Date() },
  });
  const order = await prisma.order.findFirst({ where: { id: orderId, isDeleted: false }, include });
  if (!order) return null;

  if (count > 0) {
    if (received) await sendDeliveredEmail(order, order.user?.email);
    else await sendNotReceivedAlert(order, order.user?.email);
  }
  return { status: order.status, deliveredAt: order.deliveredAt, notReceivedAt: order.notReceivedAt };
}

/** Asks customers whose parcel was shipped a few days ago if it arrived. Each parcel is asked about once. */
export async function sendDueDeliveryChecks() {
  const now = Date.now();
  const orders = await prisma.order.findMany({
    where: {
      status: "SHIPPED",
      isDeleted: false,
      deliveryCheckSentAt: null,
      notReceivedAt: null,
      shippedAt: { lte: new Date(now - DELIVERY_CHECK_AFTER_DAYS * DAY_MS), gte: new Date(now - DELIVERY_CHECK_MAX_DAYS * DAY_MS) },
      user: { isDeleted: false },
    },
    include,
    orderBy: { shippedAt: "asc" },
    take: DELIVERY_CHECK_BATCH_SIZE,
  });

  let sent = 0;
  for (const order of orders) {
    const claimed = await prisma.order.updateMany({
      where: { id: order.id, status: "SHIPPED", deliveryCheckSentAt: null },
      data: { deliveryCheckSentAt: new Date() },
    });
    if (claimed.count === 0) continue;

    if (await sendDeliveryCheck(order, order.user!.email, createParcelToken(order.id))) sent++;
    else await prisma.order.update({ where: { id: order.id }, data: { deliveryCheckSentAt: null } }); // try again tomorrow
  }
  return { due: orders.length, sent };
}

import prisma from "@/lib/prisma";
import { isDamageWindowOpen } from "@/lib/damageWindow";
import { DAMAGE_REPORT_WINDOW_HOURS } from "@/constants/constants";
import { translate } from "@/lib/translate";

export async function checkDamageEligibility(userId: string, orderId: unknown, productId: unknown) {
  const notEligible = { error: translate("api.damageOrderNotEligible", { hours: DAMAGE_REPORT_WINDOW_HOURS }), status: 400 } as const;
  if (typeof orderId !== "string" || typeof productId !== "string" || !orderId || !productId) return notEligible;

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId, isDeleted: false, status: "DELIVERED", items: { some: { productId, isDeleted: false } } },
    select: { deliveredAt: true, customerName: true, user: { select: { name: true, email: true } } },
  });
  if (!order || !isDamageWindowOpen(order.deliveredAt)) return notEligible;

  const existing = await prisma.damageReport.findFirst({
    where: { orderId, productId, userId, isDeleted: false, status: { not: "REJECTED" } },
    select: { id: true },
  });
  if (existing) return { error: translate("api.damageAlreadyReported"), status: 409 } as const;

  return { order, orderId, productId };
}

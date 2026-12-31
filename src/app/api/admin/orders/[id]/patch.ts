import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { sendOrderStatusUpdate } from "@/lib/email";
import { sendDeliveredEmail } from "@/lib/invoice";
import { invalidateCatalog } from "@/lib/catalog";
import { reduceStock } from "@/lib/paidOrder";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string; userId?: string }, context: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const { status } = await req.json();

    if (!status) {
      return NextResponse.json({ error: translate("api.statusIsRequired") }, { status: 400 });
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!existing) {
      return NextResponse.json({ error: translate("account.orders.notFound") }, { status: 404 });
    }

    const include = { user: { omit: { password: true } }, items: { include: { product: true } } } as const;

    // Reduce stock and count the promo only the first time an order is paid.
    const isConfirmingPayment = status === "PAID" && !existing.paidAt;

    let order;
    if (isConfirmingPayment) {
      const discount = existing.promoCode
        ? await prisma.discount.findFirst({ where: { code: existing.promoCode, isDeleted: false } })
        : null;

      order = await prisma.$transaction(async (tx) => {
        await reduceStock(tx, existing.items);

        if (discount) {
          const newUsedCount = discount.usedCount + 1;
          const nowLimitReached = discount.usageLimit && newUsedCount >= discount.usageLimit;
          await tx.discount.update({
            where: { id: discount.id },
            data: { usedCount: newUsedCount, status: nowLimitReached ? "EXPIRED" : discount.status },
          });
        }

        return tx.order.update({
          where: { id },
          data: { status: "PAID", paidAt: new Date() },
          include,
        });
      });
      // Stock just changed - purge cached catalogue reads.
      invalidateCatalog();
    } else {
      const updateData: any = { status };
      if (status === "SHIPPED") {
        updateData.shippedAt = new Date();
        updateData.deliveryCheckSentAt = null;
        updateData.notReceivedAt = null;
      } else if (status === "DELIVERED" && existing.status !== "DELIVERED") {
        updateData.deliveredAt = new Date();
      }

      order = await prisma.order.update({
        where: { id },
        data: updateData,
        include,
      });
    }

    // The review email also says the parcel was delivered, so only one email goes out.
    const notify = status === "DELIVERED" ? sendDeliveredEmail : sendOrderStatusUpdate;
    await notify(order, order.user?.email);

    return NextResponse.json(order);
  } catch (error) {
    console.error("[ORDER_PATCH]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

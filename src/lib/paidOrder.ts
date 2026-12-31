import { after } from "next/server";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { invalidateCatalog } from "@/lib/catalog";
import { sendOrderConfirmation } from "@/lib/email";
import { pushNewOrder } from "@/lib/push";
import {
  computeOrderTotals,
  isDiscountUsable,
  resolveOrderLines,
  type RequestedItem,
  type ResolvedLine,
} from "@/lib/orderPricing";
import { AMOUNT_TOLERANCE, UNPAID_CHECKOUT_TTL_MS } from "@/constants/constants";
import { joinName } from "@/utils/helper";
import type { ColorVariant, ShippingAddress } from "@/types";

/** Leaves out checkouts that were started but never paid; they are stored as hidden orders. */
export const EXCLUDE_UNPAID_CHECKOUTS = {
  NOT: { isDeleted: true, paidAt: null, paymentOrderId: { not: null } },
} satisfies Prisma.OrderWhereInput;

interface CheckoutDraft {
  paymentOrderId: string;
  userId: string | null;
  lines: ResolvedLine[];
  shippingAddress: ShippingAddress;
  promoCode: string | null;
  discountAmount: number;
  totalPrice: number;
}

/** Saves the order before payment, hidden, so it can be confirmed even if the browser never comes back. */
export async function saveCheckoutDraft(draft: CheckoutDraft) {
  const { shippingAddress: address, lines, ...order } = draft;

  const abandoned = {
    isDeleted: true,
    paidAt: null,
    paymentOrderId: { not: null },
    status: "PENDING",
    createdAt: { lt: new Date(Date.now() - UNPAID_CHECKOUT_TTL_MS) },
  } satisfies Prisma.OrderWhereInput;
  await prisma.$transaction([
    prisma.orderItem.deleteMany({ where: { order: abandoned } }),
    prisma.order.deleteMany({ where: abandoned }),
  ]);

  await prisma.order.create({
    data: {
      ...order,
      isDeleted: true,
      status: "PENDING",
      customerName: joinName(address.firstName, address.lastName),
      street: address.street,
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      country: address.country || "India",
      phone: address.phone,
      items: {
        create: lines.map((line) => ({
          productId: line.productId,
          quantity: line.quantity,
          price: line.unitPrice,
          color: line.color || null,
        })),
      },
    },
  });
}

export async function priceCheckout(items: RequestedItem[], promoCode?: string | null) {
  const products = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.id) }, isDeleted: false },
  });
  const resolved = resolveOrderLines(items, new Map(products.map((p) => [p.id, p])));
  if (!resolved.lines) return { error: resolved.error, lines: null };

  const found = promoCode
    ? await prisma.discount.findFirst({ where: { code: promoCode, isDeleted: false } })
    : null;
  const discount = found && isDiscountUsable(found) ? found : null;
  const { total, discountAmount } = computeOrderTotals(resolved.lines, discount);

  return { error: null, lines: resolved.lines, promoCode: discount?.code ?? null, discountAmount, totalPrice: total };
}

// Best-effort: a failure here must never block the order.
export async function saveFirstAddressAsDefault(userId: string | null, address: ShippingAddress | null) {
  if (!userId || !address) return;
  try {
    const existing = await prisma.address.count({ where: { userId, isDeleted: false } });
    if (existing > 0) return;
    await prisma.address.create({
      data: {
        userId,
        firstName: address.firstName || null,
        lastName: address.lastName || null,
        street: address.street,
        city: address.city,
        state: address.state,
        zipCode: address.zipCode || "",
        country: address.country || "India",
        phone: address.phone || null,
        isDefault: true,
      },
    });
  } catch (error) {
    console.error("[PAID_ORDER] failed to save default address", error);
  }
}

async function reduceStock(
  tx: Prisma.TransactionClient,
  lines: { productId: string; quantity: number; color: string | null }[]
) {
  const productIds = [...new Set(lines.map((l) => l.productId))];
  const products = await tx.product.findMany({ where: { id: { in: productIds } }, select: { id: true, colors: true } });
  const colorsById = new Map(products.map((p) => [p.id, Array.isArray(p.colors) ? [...(p.colors as unknown as ColorVariant[])] : []]));

  for (const line of lines) {
    const colors = colorsById.get(line.productId) ?? [];
    const variant = line.color ? colors.findIndex((c) => c?.name === line.color) : -1;
    if (variant >= 0 && colors[variant].stock != null) {
      colors[variant] = { ...colors[variant], stock: Math.max(0, Number(colors[variant].stock) - line.quantity) };
      await tx.product.update({ where: { id: line.productId }, data: { colors: colors as unknown as Prisma.InputJsonValue } });
    } else {
      await tx.product.update({ where: { id: line.productId }, data: { stock: { decrement: line.quantity } } });
    }
  }
  await tx.product.updateMany({ where: { id: { in: productIds }, stock: { lt: 0 } }, data: { stock: 0 } });
}

const findOrder = (paymentOrderId: string) =>
  prisma.order.findUnique({
    where: { paymentOrderId },
    include: { user: { select: { email: true } }, items: { include: { product: true } } },
  });

/**
 * Confirms the saved order for a verified payment. The browser and Razorpay's webhook both call
 * this, in any order or at once; only the first call changes anything.
 */
export async function recordPaidOrder(params: { paymentId: string; paymentOrderId: string; amountPaid: number }) {
  const { paymentId, paymentOrderId, amountPaid } = params;

  const draft = await findOrder(paymentOrderId);
  if (!draft || draft.paidAt) return draft;

  if (!(Math.abs(amountPaid - draft.totalPrice) <= AMOUNT_TOLERANCE)) {
    console.error("[PAID_ORDER] amount mismatch", { paymentOrderId, amountPaid, expected: draft.totalPrice });
    return null;
  }

  const { userId, promoCode, items } = draft;
  const confirmed = await prisma.$transaction(async (tx) => {
    const now = new Date();
    const { count } = await tx.order.updateMany({
      where: { id: draft.id, paidAt: null },
      data: { status: "PAID", isDeleted: false, paymentId, paidAt: now, createdAt: now },
    });
    if (count === 0) return false;

    if (promoCode) {
      const discount = await tx.discount.findFirst({ where: { code: promoCode, isDeleted: false } });
      if (discount) {
        const limitReached = !!discount.usageLimit && discount.usedCount + 1 >= discount.usageLimit;
        await tx.discount.update({
          where: { id: discount.id },
          data: { usedCount: { increment: 1 }, ...(limitReached && { status: "EXPIRED" }) },
        });
      }
    }

    if (userId) {
      await tx.cartItem.deleteMany({ where: { userId, productId: { in: items.map((i) => i.productId) } } });
    }

    await reduceStock(tx, items);
    return true;
  }, { timeout: 20000 });

  const order = await findOrder(paymentOrderId);
  if (confirmed && order) {
    invalidateCatalog();
    after(() => pushNewOrder(order));
    after(async () => {
      const [firstName, ...rest] = (order.customerName ?? "").split(" ");
      await saveFirstAddressAsDefault(userId, {
        firstName,
        lastName: rest.join(" "),
        street: order.street ?? "",
        city: order.city ?? "",
        state: order.state ?? "",
        zipCode: order.zipCode ?? "",
        country: order.country,
        phone: order.phone ?? "",
      });
      await sendOrderConfirmation(order, order.user?.email);
    });
  }
  return order;
}

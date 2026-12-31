import { after } from "next/server";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { invalidateCatalog } from "@/lib/catalog";
import { sendOrderConfirmation, sendSoldOutRefund } from "@/lib/email";
import { pushNewOrder } from "@/lib/push";
import {
  computeOrderTotals,
  isDiscountUsable,
  resolveOrderLines,
  type RequestedItem,
  type ResolvedLine,
} from "@/lib/orderPricing";
import { AMOUNT_TOLERANCE, STOCK_HOLD_MS, UNPAID_CHECKOUT_TTL_MS } from "@/constants/constants";
import { translate } from "@/lib/translate";
import { joinName } from "@/utils/helper";
import type { ShippingAddress } from "@/types";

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

/** Saves the unpaid order and holds the pieces. Returns an error if someone else has them. */
export async function saveCheckoutDraft(draft: CheckoutDraft): Promise<string | null> {
  const { shippingAddress: address, lines, ...order } = draft;

  const abandoned = {
    isDeleted: true,
    paidAt: null,
    paymentOrderId: { not: null },
    status: { in: ["PENDING", "CANCELLED"] },
    createdAt: { lt: new Date(Date.now() - UNPAID_CHECKOUT_TTL_MS) },
  } satisfies Prisma.OrderWhereInput;
  await prisma.$transaction([
    prisma.orderItem.deleteMany({ where: { order: abandoned } }),
    prisma.order.deleteMany({ where: abandoned }),
  ]);

  return prisma.$transaction(async (tx) => {
    const buyer = { userId: order.userId, phone: address.phone };
    await lockProducts(tx, lines);
    const stock = await checkStock(tx, lines, buyer);
    if (stock !== "ok") return translate(stock === "held" ? "api.pieceIsBeingBought" : "api.oneOrMoreItemsAreNo");

    // A new try replaces the same buyer's earlier hold.
    if (buyer.userId || buyer.phone) {
      await tx.order.updateMany({
        where: { ...(buyer.userId ? { userId: buyer.userId } : { userId: null, phone: buyer.phone }), isDeleted: true, status: "PENDING", paidAt: null, paymentOrderId: { not: null } },
        data: { status: "CANCELLED" },
      });
    }

    await tx.order.create({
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
    return null;
  }, { timeout: 20000 });
}

export async function priceCheckout(items: RequestedItem[], promoCode?: string | null) {
  // An object here would be read as a database filter and could match any code or product.
  if (!Array.isArray(items) || !items.every((i) => typeof i?.id === "string")) {
    return { error: translate("api.oneOrMoreItemsAreNo"), lines: null };
  }

  const products = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.id) }, isDeleted: false },
  });
  const resolved = resolveOrderLines(items, new Map(products.map((p) => [p.id, p])));
  if (!resolved.lines) return { error: resolved.error, lines: null };

  const found = promoCode && typeof promoCode === "string"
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

interface StockLine {
  productId: string;
  quantity: number;
}

interface Buyer {
  userId: string | null;
  phone?: string | null;
}

/** Locks the products so only one buyer at a time can be checked against their stock. */
async function lockProducts(tx: Prisma.TransactionClient, lines: StockLine[]) {
  const ids = [...new Set(lines.map((l) => l.productId))].sort();
  await tx.$queryRaw`SELECT "id" FROM "Product" WHERE "id" = ANY(${ids}) ORDER BY "id" FOR UPDATE`;
}

const isSameBuyer = (a: Buyer, b: Buyer) => (a.userId || b.userId ? a.userId === b.userId : !!a.phone && a.phone === b.phone);

/** Compares the lines with the stock left after other buyers' holds. Call lockProducts first. */
async function checkStock(tx: Prisma.TransactionClient, lines: StockLine[], buyer: Buyer): Promise<"ok" | "held" | "sold-out"> {
  const productIds = lines.map((l) => l.productId);
  const [products, held] = await Promise.all([
    tx.product.findMany({ where: { id: { in: productIds } }, select: { id: true, stock: true } }),
    tx.orderItem.findMany({
      where: {
        productId: { in: productIds },
        order: {
          isDeleted: true,
          status: "PENDING",
          paidAt: null,
          paymentOrderId: { not: null },
          createdAt: { gte: new Date(Date.now() - STOCK_HOLD_MS) },
        },
      },
      select: { productId: true, quantity: true, order: { select: { userId: true, phone: true } } },
    }),
  ]);

  let result: "ok" | "held" = "ok";
  for (const { id, stock } of products) {
    const sum = (rows: StockLine[]) => rows.reduce((n, r) => (r.productId === id ? n + r.quantity : n), 0);
    const wanted = sum(lines);
    if (wanted > stock) return "sold-out";
    if (wanted > stock - sum(held.filter((h) => !isSameBuyer(h.order, buyer)))) result = "held";
  }
  return result;
}

/** Frees the pieces when the payment window is closed. */
export async function releaseStockHold(paymentOrderId: string) {
  await prisma.order.updateMany({
    where: { paymentOrderId, isDeleted: true, status: "PENDING", paidAt: null },
    data: { status: "CANCELLED" },
  });
}

/** Stock belongs to the product and is shared by all its colors. */
export async function reduceStock(tx: Prisma.TransactionClient, lines: StockLine[]) {
  for (const { productId, quantity } of lines) {
    await tx.product.update({ where: { id: productId }, data: { stock: { decrement: quantity } } });
  }
  await tx.product.updateMany({ where: { id: { in: lines.map((l) => l.productId) }, stock: { lt: 0 } }, data: { stock: 0 } });
}

const findOrder = (paymentOrderId: string) =>
  prisma.order.findUnique({
    where: { paymentOrderId },
    include: { user: { select: { email: true } }, items: { include: { product: true } } },
  });

/** Confirms a paid order once. If the pieces are gone, it is cancelled for a refund. */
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
    await lockProducts(tx, items);
    const now = new Date();
    const { count } = await tx.order.updateMany({
      where: { id: draft.id, paidAt: null },
      data: { status: "PAID", isDeleted: false, paymentId, paidAt: now, createdAt: now },
    });
    if (count === 0) return false;

    if ((await checkStock(tx, items, draft)) !== "ok") {
      await tx.order.update({ where: { id: draft.id }, data: { status: "CANCELLED" } });
      return true;
    }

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
    after(() => pushNewOrder(order));
    if (order.status === "CANCELLED") {
      after(() => sendSoldOutRefund(order, order.user?.email));
      return order;
    }
    invalidateCatalog();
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

import { renderToBuffer } from "@react-pdf/renderer";
import type { Prisma } from "@prisma/client";
import { InvoiceDocument } from "@/components/invoice/InvoiceDocument";
import { FIRST_INVOICE_NO } from "@/constants/constants";
import { sendReviewReminder } from "@/lib/email";
import prisma from "@/lib/prisma";

const INVOICE_LOCK = 4801;

/** Gives the order the next bill number, only once. The lock stops two orders getting the same number. */
async function assignInvoiceNumber(orderId: string) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(${INVOICE_LOCK}::bigint)`;
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId }, select: { invoiceNo: true, invoicedAt: true } });
    if (order.invoiceNo && order.invoicedAt) return { invoiceNo: order.invoiceNo, invoicedAt: order.invoicedAt };

    const { _max } = await tx.order.aggregate({ _max: { invoiceNo: true } });
    const data = { invoiceNo: Math.max(FIRST_INVOICE_NO, (_max.invoiceNo ?? 0) + 1), invoicedAt: new Date() };
    await tx.order.update({ where: { id: orderId }, data });
    return data;
  });
}

/** Makes the invoice PDF for a delivered order. */
export async function createInvoice(orderId: string) {
  const invoice = await assignInvoiceNumber(orderId);
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: orderId },
    include: { items: { where: { isDeleted: false }, include: { product: { select: { name: true } } }, orderBy: { createdAt: "asc" } } },
  });
  const content = await renderToBuffer(<InvoiceDocument order={{ ...order, ...invoice }} />);
  return { filename: `Culture-Signature-Invoice-${invoice.invoiceNo}.pdf`, content };
}

type DeliveredOrder = Prisma.OrderGetPayload<{ include: { items: { include: { product: true } } } }>;

/** Sends the review email with the invoice. A failed invoice never stops the email. */
export async function sendDeliveredEmail(order: DeliveredOrder, customerEmail?: string | null) {
  const invoice = await createInvoice(order.id).catch((error) => {
    console.error("[INVOICE]", error);
    return undefined;
  });
  await sendReviewReminder(order, customerEmail, invoice);
}

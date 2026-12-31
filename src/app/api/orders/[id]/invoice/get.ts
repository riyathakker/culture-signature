import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { createInvoice } from "@/lib/invoice";
import { translate } from "@/lib/translate";

export default async function handler(req: NextRequest & { userId?: string }, context: { params: Promise<{ id: string }> }) {
  if (!req.userId) return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });

  const { id } = await context.params;
  const order = await prisma.order.findFirst({
    where: { id, userId: req.userId, isDeleted: false, status: "DELIVERED" },
    select: { id: true },
  });
  if (!order) return NextResponse.json({ error: translate("account.orders.notFound") }, { status: 404 });

  const { filename, content } = await createInvoice(order.id);
  return new Response(new Uint8Array(content), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

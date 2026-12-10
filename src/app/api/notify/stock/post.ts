import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { rateLimit, getClientIp } from "@/lib/rateLimit";
import { EMAIL_RE } from "@/lib/stockNotify";

/**
 * "Notify me when it's back in stock". Signed-in shoppers use their account
 * email; guests supply one. Idempotent: asking twice never creates a second
 * request, and the response doesn't reveal whether an address was already on file.
 */
export default async function handler(req: NextRequest & { userEmail?: string; userId?: string }) {
  try {
    const ip = getClientIp(req);
    if (!rateLimit(`stock-notify:${ip}`, 15, 10 * 60 * 1000).allowed) {
      return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const productId = typeof body?.productId === "string" ? body.productId : "";
    const rawEmail = typeof body?.email === "string" && body.email.trim() ? body.email : req.userEmail;
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

    if (!productId) {
      return NextResponse.json({ error: "Product is required." }, { status: 400 });
    }
    if (!EMAIL_RE.test(email) || email.length > 254) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const product = await prisma.product.findFirst({
      where: { id: productId, isDeleted: false },
      select: { id: true, stock: true },
    });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    // Already available — no need to wait; let the page tell the shopper.
    if (product.stock > 0) {
      return NextResponse.json({ ok: true, inStock: true }, { status: 200 });
    }

    // Asking again after an earlier alert re-arms the request (notifiedAt → null).
    await prisma.stockNotification.upsert({
      where: { productId_email: { productId, email } },
      update: { notifiedAt: null, userId: req.userId ?? undefined },
      create: { productId, email, userId: req.userId ?? null },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("[NOTIFY_STOCK_POST]", error);
    return NextResponse.json({ error: "Could not save your request. Please try again." }, { status: 500 });
  }
}

import { NextResponse, after, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { invalidateCatalog } from "@/lib/catalog";
import { parseProductDetails } from "@/lib/productDetails";
import { notifyBackInStock } from "@/lib/stockNotify";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string; userId?: string }, context: { params: Promise<{ id: string }> }) {
  const session = await auth();

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const { title: name, description, price, discount, stock, categoryId, images, isFeatured, isLimitedDrop, colors } = body;

    if (name !== undefined && name.length > 50) {
      return NextResponse.json({ error: translate("api.productNameMustBe50Characters") }, { status: 400 });
    }
    if (description !== undefined && description && description.length > 255) {
      return NextResponse.json({ error: translate("api.descriptionMustBe255CharactersOr") }, { status: 400 });
    }

    const details = parseProductDetails(body);
    if (!details) {
      return NextResponse.json({ error: translate("api.productDetailsTooLong") }, { status: 400 });
    }

    // Needed to detect an out-of-stock → in-stock transition (for "notify me" emails).
    const previous = stock !== undefined
      ? await prisma.product.findUnique({ where: { id }, select: { stock: true } })
      : null;

    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        description,
        discount: discount !== undefined ? parseFloat(discount) : undefined,
        price: price !== undefined ? parseFloat(price) : undefined,
        stock: stock !== undefined ? parseInt(stock) : undefined,
        categoryId,
        images,
        isFeatured,
        ...(isLimitedDrop !== undefined && { isLimitedDrop }),
        ...(colors !== undefined && { colors }),
        ...details,
      },
      include: {
        category: true,
      },
    });

    invalidateCatalog();

    // Back in stock: email the people who asked to be notified, after the response is sent.
    if (previous && previous.stock <= 0 && product.stock > 0) {
      after(() => notifyBackInStock(product.id));
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("[PRODUCT_PATCH]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

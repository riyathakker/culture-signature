import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { invalidateCatalog } from "@/lib/catalog";

export default async function handler(req: NextRequest & { userEmail?: string; userId?: string }, context: { params: Promise<{ id: string }> }) {
  const session = await auth();

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const { title: name, description, price, discount, stock, categoryId, images, isFeatured, isLimitedDrop, colors } = body;

    if (name !== undefined && name.length > 50) {
      return NextResponse.json({ error: "Product name must be 50 characters or fewer" }, { status: 400 });
    }
    if (description !== undefined && description && description.length > 255) {
      return NextResponse.json({ error: "Description must be 255 characters or fewer" }, { status: 400 });
    }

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
      },
      include: {
        category: true,
      },
    });

    invalidateCatalog();
    return NextResponse.json(product);
  } catch (error) {
    console.error("[PRODUCT_PATCH]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

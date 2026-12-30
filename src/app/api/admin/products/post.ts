import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { invalidateCatalog } from "@/lib/catalog";
import { parseProductDetails } from "@/lib/productDetails";

import { translate } from "@/lib/translate";
export default async function handler(req: NextRequest & { userEmail?: string; userId?: string }) {
  const session = await auth();

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: translate("api.unauthorized") }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { title: name, description, price, discount, stock, categoryId, images, isFeatured, isLimitedDrop, colors } = body;

    if (!name || !price || !stock || !categoryId) {
      return NextResponse.json({ error: translate("api.missingRequiredFields") }, { status: 400 });
    }

    if (name.length > 50) {
      return NextResponse.json({ error: translate("api.productNameMustBe50Characters") }, { status: 400 });
    }
    if (description && description.length > 255) {
      return NextResponse.json({ error: translate("api.descriptionMustBe255CharactersOr") }, { status: 400 });
    }

    const details = parseProductDetails(body);
    if (!details) {
      return NextResponse.json({ error: translate("api.productDetailsTooLong") }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        discount: discount !== undefined ? parseFloat(discount) : 0,
        stock: parseInt(stock),
        categoryId,
        images: images || [],
        isFeatured: isFeatured || false,
        isLimitedDrop: isLimitedDrop || false,
        ...(colors !== undefined && { colors }),
        ...details,
      },
      include: {
        category: true,
      },
    });

    invalidateCatalog();
    return NextResponse.json(product);
  } catch (error) {
    console.error("[PRODUCTS_POST]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { getFilterIndex, getHomeSections, getShopPage } from "@/lib/catalog";

import { translate } from "@/lib/translate";
const toNumberOrNull = (v: string | null) => (v !== null && v !== "" && Number.isFinite(Number(v)) ? Number(v) : null);

export default async function handler(req: NextRequest & { userEmail?: string }) {
  const { searchParams } = new URL(req.url);
  const categoryParam = searchParams.get("categoryId");
  const categoryIds = categoryParam ? categoryParam.split(",").filter(Boolean) : [];
  const sections = searchParams.get("sections");
  const search = searchParams.get("search")?.trim() || "";
  const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : undefined;

  // Pagination is opt-in: only when `page` is present. Callers that don't pass
  // it keep getting a plain array.
  const pageParam = searchParams.get("page");
  const isPaginated = pageParam !== null;

  try {
    if (searchParams.get("index") === "1") return NextResponse.json(await getFilterIndex());

    // Home-page sections (cached; see lib/catalog).
    if (sections) {
      const wanted = sections.split(",").filter(Boolean);
      const data = await getHomeSections();
      return NextResponse.json({
        newArrivals: wanted.includes("new") ? data.newArrivals : [],
        featured: wanted.includes("featured") ? data.featured : [],
      });
    }

    if (!isPaginated) {
      const where: Prisma.ProductWhereInput = {
        isDeleted: false,
        ...(categoryIds.length > 0 ? { categoryId: { in: categoryIds } } : {}),
        ...(search && {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
            { category: { name: { contains: search, mode: "insensitive" } } },
          ],
        }),
      };
      const products = await prisma.product.findMany({
        where,
        include: { category: true },
        orderBy: { createdAt: "desc" },
        take: limit,
      });
      return NextResponse.json(products);
    }

    // ---- Paginated branch (shop/collections/new-arrivals) ----
    const page = Math.max(1, parseInt(pageParam!) || 1);
    const pageSize = Math.min(48, Math.max(1, limit ?? 12));

    const result = await getShopPage({
      page,
      pageSize,
      categoryIds,
      search,
      minPrice: toNumberOrNull(searchParams.get("minPrice")),
      maxPrice: toNumberOrNull(searchParams.get("maxPrice")),
      inStock: searchParams.get("inStock") === "true",
      hasDiscount: searchParams.get("hasDiscount") === "true",
      sort: searchParams.get("sort") || "newest",
      maxTotal: toNumberOrNull(searchParams.get("maxTotal")),
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("[PRODUCTS_GET]", error);
    return NextResponse.json({ error: translate("api.internalServerError") }, { status: 500 });
  }
}

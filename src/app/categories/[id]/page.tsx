import { SHOP_PAGE_SIZE } from "@/constants/constants";
import { getShopPage } from "@/lib/catalog";
import prisma from "@/lib/prisma";
import type { ShopSeed } from "@/store/productStore";
import { CategoryPageClient } from "./CategoryPageClient";

const toPrice = (v: string | string[] | undefined) => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isFinite(n) && n > 0 ? n : null;
};

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ minPrice?: string; maxPrice?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;

  // Fetched on the server so the product grid is in the HTML crawlers receive.
  let initial: ShopSeed | null = null;
  let categoryName: string | undefined;
  try {
    const [result, category] = await Promise.all([
      getShopPage({
        page: 1,
        pageSize: SHOP_PAGE_SIZE,
        categoryIds: [id],
        minPrice: toPrice(sp.minPrice),
        maxPrice: toPrice(sp.maxPrice),
        inStock: false,
        hasDiscount: false,
        sort: "newest",
      }),
      prisma.category.findFirst({ where: { id, isDeleted: false }, select: { name: true } }),
    ]);
    initial = result as unknown as ShopSeed;
    categoryName = category?.name;
  } catch (error) {
    console.error("[CATEGORY_DATA]", error);
  }

  return <CategoryPageClient initial={initial} categoryName={categoryName} />;
}

import { SHOP_PAGE_SIZE } from "@/constants/constants";
import { getShopPage } from "@/lib/catalog";
import prisma from "@/lib/prisma";
import { queryFromSearchParams } from "@/lib/shopQuery";
import type { ShopSeed } from "@/store/productStore";
import { CategoryPageClient } from "./CategoryPageClient";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const q = queryFromSearchParams(await searchParams);

  // Fetched on the server so the product grid is in the HTML crawlers receive.
  let initial: ShopSeed | null = null;
  let categoryName: string | undefined;
  try {
    const [result, category] = await Promise.all([
      getShopPage({
        page: 1,
        pageSize: SHOP_PAGE_SIZE,
        categoryIds: [id],
        minPrice: q.minPrice,
        maxPrice: q.maxPrice,
        inStock: q.inStock,
        hasDiscount: q.hasDiscount,
        sort: q.sort,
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

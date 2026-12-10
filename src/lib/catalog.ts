import { unstable_cache, revalidateTag } from "next/cache";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";

/**
 * Cached, read-only access to the public catalogue.
 *
 * Every public page (home, product, listings) reads through here, so a page
 * view costs one cache lookup instead of several database round-trips to a
 * remote Postgres. Entries live for CATALOG_REVALIDATE_SECONDS and are also
 * purged immediately by `invalidateCatalog()`, which every write path
 * (admin product/category edits, order placement and payment) calls.
 */
export const CATALOG_TAG = "catalog";
const CATALOG_REVALIDATE_SECONDS = 60;
const cacheOpts = { revalidate: CATALOG_REVALIDATE_SECONDS, tags: [CATALOG_TAG] };

/** Purge every cached catalogue read. Call after any product/category/stock write. */
export function invalidateCatalog() {
  try {
    revalidateTag(CATALOG_TAG, { expire: 0 });
  } catch (error) {
    // Never fail a write because the cache purge failed — entries still expire on their own.
    console.error("[CATALOG_INVALIDATE]", error);
  }
}

// Home-page "New Arrivals": the 12 newest in-stock, non-featured products.
export const NEW_ARRIVALS_LIMIT = 12;

export const getHomeSections = unstable_cache(
  async () => {
    const [newArrivals, featured] = await Promise.all([
      prisma.product.findMany({
        where: { isDeleted: false, isFeatured: false, stock: { gt: 0 } },
        include: { category: true },
        orderBy: { createdAt: "desc" },
        take: NEW_ARRIVALS_LIMIT,
      }),
      prisma.product.findMany({
        where: { isDeleted: false, isFeatured: true, stock: { gt: 0 } },
        include: { category: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);
    return { newArrivals, featured };
  },
  ["catalog-home-sections"],
  cacheOpts
);

export const getActiveCategories = unstable_cache(
  async () =>
    prisma.category.findMany({
      where: { status: "ACTIVE", isDeleted: false },
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    }),
  ["catalog-active-categories"],
  cacheOpts
);

const getProductByIdCached = unstable_cache(
  async (id: string) =>
    prisma.product.findUnique({
      where: { id, isDeleted: false },
      include: { category: true },
    }),
  ["catalog-product"],
  cacheOpts
);
// React cache() on top dedupes generateMetadata + the page within one request.
export const getProductById = cache(getProductByIdCached);

export const getRelatedProducts = unstable_cache(
  async (categoryId: string, excludeId: string) =>
    prisma.product.findMany({
      where: { categoryId, isDeleted: false, id: { not: excludeId } },
      include: { category: true },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
  ["catalog-related"],
  cacheOpts
);

export interface ShopPageQuery {
  page: number;
  pageSize: number;
  categoryIds: string[];
  minPrice: number | null;
  maxPrice: number | null;
  inStock: boolean;
  hasDiscount: boolean;
  sort: string;
  maxTotal?: number | null;
}

async function queryShopPage(q: ShopPageQuery & { search: string }) {
  const where: Prisma.ProductWhereInput = {
    isDeleted: false,
    ...(q.categoryIds.length > 0 ? { categoryId: { in: q.categoryIds } } : {}),
    ...(q.search && {
      OR: [
        { name: { contains: q.search, mode: "insensitive" } },
        { description: { contains: q.search, mode: "insensitive" } },
        { category: { name: { contains: q.search, mode: "insensitive" } } },
      ],
    }),
  };

  if (q.minPrice !== null || q.maxPrice !== null) {
    where.price = {
      ...(q.minPrice !== null ? { gte: q.minPrice } : {}),
      ...(q.maxPrice !== null ? { lte: q.maxPrice } : {}),
    };
  }
  if (q.inStock) where.stock = { gt: 0 };
  if (q.hasDiscount) where.discount = { gt: 0 };

  if (q.maxTotal) {
    const newest = await prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: q.maxTotal,
      select: { id: true },
    });
    where.id = { in: newest.map((p) => p.id) };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    q.sort === "price-low"
      ? { price: "asc" }
      : q.sort === "price-high"
      ? { price: "desc" }
      : q.sort === "popularity"
      ? { reviews: { _count: "desc" } }
      : { createdAt: "desc" };

  const skip = (q.page - 1) * q.pageSize;

  // Page query, matching-count and the global price ceiling (price slider) together.
  const [items, total, priceAgg] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy,
      skip,
      take: q.pageSize,
    }),
    prisma.product.count({ where }),
    prisma.product.aggregate({ where: { isDeleted: false }, _max: { price: true } }),
  ]);

  return {
    items,
    total,
    page: q.page,
    pageSize: q.pageSize,
    hasMore: skip + items.length < total,
    priceMax: priceAgg._max.price ?? 0,
  };
}

const getShopPageCached = unstable_cache(queryShopPage, ["catalog-shop-page"], cacheOpts);

/**
 * One page of the shop/collections/new-arrivals grid. Free-text searches skip
 * the cache (unbounded key space); everything else is cached per filter set.
 */
export function getShopPage(q: ShopPageQuery & { search?: string }) {
  const search = (q.search ?? "").trim();
  const query = { ...q, search, categoryIds: [...q.categoryIds].sort() };
  return search ? queryShopPage(query) : getShopPageCached(query);
}

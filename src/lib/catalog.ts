import { CATALOG_REVALIDATE_SECONDS, CATALOG_TAG, NEW_ARRIVALS_LIMIT } from "@/constants/constants";
import { unstable_cache, revalidateTag } from "next/cache";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";

const cacheOpts = { revalidate: CATALOG_REVALIDATE_SECONDS, tags: [CATALOG_TAG] };

/** Purge every cached catalogue read. Call after any product/category/stock write. */
export function invalidateCatalog() {
  try {
    revalidateTag(CATALOG_TAG, { expire: 0 });
  } catch (error) {
    // Never fail a write because the cache purge failed - entries still expire on their own.
    console.error("[CATALOG_INVALIDATE]", error);
  }
}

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

const sellingPrice = (p: { price: number; discount: number }) => p.price - (p.discount || 0);

/** Just the fields the shop filters use, for every product, newest first. */
export const getFilterIndex = unstable_cache(
  async () =>
    prisma.product.findMany({
      where: { isDeleted: false },
      select: { categoryId: true, price: true, discount: true, stock: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),
  ["catalog-filter-index-v2"],
  cacheOpts
);

interface ShopPageQuery {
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

  if (q.inStock) where.stock = { gt: 0 };
  if (q.hasDiscount) where.discount = { gt: 0 };

  if (q.maxTotal) {
    const newest = await prisma.product.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }], // same tie-break as getFilterIndex
      take: q.maxTotal,
      select: { id: true },
    });
    where.id = { in: newest.map((p) => p.id) };
  }

  const sortsByPrice = q.sort === "price-low" || q.sort === "price-high";
  const filtersByPrice = q.minPrice !== null || q.maxPrice !== null;

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    q.sort === "popularity" ? { reviews: { _count: "desc" } } : { createdAt: "desc" };

  const skip = (q.page - 1) * q.pageSize;

  // Selling price (price - discount) is computed, so Prisma can't filter or sort on it.
  const pricedPage = async () => {
    const rows = await prisma.product.findMany({
      where,
      select: { id: true, price: true, discount: true },
      orderBy: { createdAt: "desc" },
    });
    const inRange = rows.filter((r) => {
      const sp = sellingPrice(r);
      return (q.minPrice === null || sp >= q.minPrice) && (q.maxPrice === null || sp <= q.maxPrice);
    });
    if (sortsByPrice) {
      const dir = q.sort === "price-low" ? 1 : -1;
      inRange.sort((x, y) => (sellingPrice(x) - sellingPrice(y)) * dir);
    }
    const ids = inRange.slice(skip, skip + q.pageSize).map((r) => r.id);
    const found = await prisma.product.findMany({ where: { id: { in: ids } }, include: { category: true } });
    const byId = new Map(found.map((p) => [p.id, p]));
    return { items: ids.map((id) => byId.get(id)!).filter(Boolean), total: inRange.length };
  };

  const { items, total } = await (filtersByPrice || sortsByPrice
    ? pricedPage()
    : Promise.all([
        prisma.product.findMany({ where, include: { category: true }, orderBy, skip, take: q.pageSize }),
        prisma.product.count({ where }),
      ]).then(([items, total]) => ({ items, total })));

  return {
    items,
    total,
    page: q.page,
    pageSize: q.pageSize,
    hasMore: skip + items.length < total,
  };
}

const getShopPageCached = unstable_cache(queryShopPage, ["catalog-shop-page-v3"], cacheOpts);

/**
 * One page of the shop/collections/new-arrivals grid. Free-text searches skip
 * the cache (unbounded key space); everything else is cached per filter set.
 */
export async function getShopPage(q: ShopPageQuery & { search?: string }) {
  const search = (q.search ?? "").trim();
  const query = { ...q, search, categoryIds: [...q.categoryIds].sort() };
  const [page, index] = await Promise.all([
    search ? queryShopPage(query) : getShopPageCached(query),
    getFilterIndex(),
  ]);
  return { ...page, priceMax: index.reduce((max, p) => Math.max(max, sellingPrice(p)), 0) };
}

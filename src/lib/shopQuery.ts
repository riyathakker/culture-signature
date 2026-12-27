export const SHOP_SORTS = ["newest", "price-low", "price-high", "popularity"] as const;

export interface ShopQuery {
  categoryIds: string[];
  minPrice: number | null;
  maxPrice: number | null;
  inStock: boolean;
  hasDiscount: boolean;
  sort: string;
}

const toPrice = (v: string | null) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
};

export function parseShopQuery(get: (key: string) => string | null | undefined): ShopQuery {
  const sort = get("sort") ?? "";
  return {
    categoryIds: (get("categories") ?? "").split(",").filter(Boolean),
    minPrice: toPrice(get("minPrice") ?? null),
    maxPrice: toPrice(get("maxPrice") ?? null),
    inStock: get("inStock") === "1",
    hasDiscount: get("discount") === "1",
    sort: (SHOP_SORTS as readonly string[]).includes(sort) ? sort : "newest",
  };
}

export const queryFromSearchParams = (sp: Record<string, string | string[] | undefined>) =>
  parseShopQuery((k) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)));

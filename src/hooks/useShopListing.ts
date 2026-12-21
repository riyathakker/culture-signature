import { useEffect, useState } from "react";
import { useProductStore, type ShopSeed } from "@/store/productStore";

type Filters = Parameters<ReturnType<typeof useProductStore.getState>["loadShopProducts"]>[0];

/**
 * Shop-style listing seeded by the server. The first render shows `initial` (so the
 * HTML Google receives already contains products); on mount the store adopts it
 * without a fetch, and later filter changes go through the normal client load.
 */
export function useShopListing(initial: ShopSeed | null, filters: Filters, pageSize: number) {
  const store = useProductStore();
  const filtersKey = JSON.stringify(filters);
  const [initialKey] = useState(filtersKey);

  // True once the store holds the listing for exactly these filters.
  const inStore = store.shopPage > 0 && JSON.stringify(store.shopFilters) === filtersKey;

  useEffect(() => {
    if (inStore) return;
    const f = JSON.parse(filtersKey);
    if (initial && filtersKey === initialKey) store.seedShopProducts(initial, f, pageSize);
    else store.loadShopProducts(f, pageSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey]);

  if (!inStore && initial && filtersKey === initialKey) {
    return {
      shopProducts: initial.items,
      shopTotal: initial.total,
      shopHasMore: initial.hasMore,
      shopPriceMax: initial.priceMax,
      shopLoading: false,
      shopLoadingMore: false,
      loadMoreShopProducts: store.loadMoreShopProducts,
    };
  }
  return store;
}

import { SHOP_CLIENT_CACHE_MS, SHOP_PAGE_SIZE } from "@/constants/constants";
import { create } from "zustand";
import { FilterIndexItem, Product } from "@/types";
import { ProductService } from "@/services/product";
import { showLoadError } from "@/lib/loadError";
import { optimisticRemove, optimisticUpdate } from "@/lib/optimistic";
import { request } from "@/lib/request";

interface ShopFilters {
  categoryIds?: string[];
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  hasDiscount?: boolean;
  sort?: string;
  maxTotal?: number;
}

let homeSectionsPromise: Promise<void> | null = null;
let filterIndexPromise: Promise<void> | null = null;

const shopPageCache = new Map<string, { at: number; result: Promise<ShopSeed> }>();

// Cached briefly, so going back to old filters is instant.
function fetchShopPage(filters: ShopFilters, page: number, pageSize: number) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(pageSize));
  if (filters.categoryIds?.length) params.set("categoryId", filters.categoryIds.join(","));
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.minPrice) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice != null) params.set("maxPrice", String(filters.maxPrice));
  if (filters.inStock) params.set("inStock", "true");
  if (filters.hasDiscount) params.set("hasDiscount", "true");
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.maxTotal) params.set("maxTotal", String(filters.maxTotal));

  const key = params.toString();
  const cached = shopPageCache.get(key);
  if (cached && Date.now() - cached.at < SHOP_CLIENT_CACHE_MS) return cached.result;

  const result = requestShopPage(key);
  shopPageCache.set(key, { at: Date.now(), result });
  result.catch(() => shopPageCache.delete(key));
  return result;
}

async function requestShopPage(query: string): Promise<ShopSeed> {
  const res = await request(`/api/products?${query}`);
  if (!res.ok) throw new Error(`Products request failed (${res.status})`);
  const data = await res.json();
  return {
    items: (Array.isArray(data?.items) ? data.items : []) as Product[],
    total: (data?.total ?? 0) as number,
    hasMore: Boolean(data?.hasMore),
    priceMax: (data?.priceMax ?? 0) as number,
  };
}

/** Counts matching products in the browser. Keep the same rules as queryShopPage. */
export function countShopProducts(index: FilterIndexItem[], filters: ShopFilters): number | undefined {
  if (index.length === 0 || filters.search?.trim()) return undefined;
  const { categoryIds, inStock, hasDiscount, maxTotal, minPrice = 0, maxPrice = Infinity } = filters;
  return index
    .filter((p) =>
      (!categoryIds?.length || categoryIds.includes(p.categoryId)) &&
      (!inStock || p.stock > 0) &&
      (!hasDiscount || p.discount > 0)
    )
    .slice(0, maxTotal)
    .filter((p) => {
      const price = p.price - (p.discount || 0);
      return price >= minPrice && price <= maxPrice;
    }).length;
}

/** First page of a listing, rendered on the server. */
export interface ShopSeed {
  items: Product[];
  total: number;
  hasMore: boolean;
  priceMax: number;
}

interface ProductState {
  products: Product[];
  totalProducts: number;
  newArrivals: Product[];
  featuredProducts: Product[];
  isLoading: boolean;
  lastFetched: number | null;
  lastFetchedNewArrivals: number | null;
  lastFetchedFeatured: number | null;
  filterIndex: FilterIndexItem[];
  lastFetchedFilterIndex: number | null;

  // Shop/collections infinite-scroll slice
  shopProducts: Product[];
  shopTotal: number;
  shopPage: number;
  shopFilters: ShopFilters;
  shopPageSize: number;
  shopHasMore: boolean;
  shopPriceMax: number;
  shopLoading: boolean;      // first page (shows skeletons)
  shopLoadingMore: boolean;  // next pages (shows a spinner)

  updateProduct: (product: Product) => void;
  addProduct: (product: Product) => void;

  fetchProducts: (force?: boolean, params?: { page?: number; limit?: number; query?: string; categoryId?: string; status?: string }) => Promise<void>;
  fetchHomeSections: () => Promise<void>;
  fetchFilterIndex: () => Promise<void>;
  seedShopProducts: (data: ShopSeed, filters: ShopFilters, pageSize: number) => void;  // server-rendered page 1, no fetch
  loadShopProducts: (filters: ShopFilters, pageSize?: number) => Promise<void>;  // page 1 (filters changed)
  loadMoreShopProducts: () => Promise<void>;                  // next page (scroll)

  createProduct: (data: any) => Promise<Product>;
  updateProductById: (id: string, data: any) => Promise<Product>;
  quickUpdateProduct: (id: string, data: Partial<Product>) => Promise<Product>;
  deleteProductById: (id: string) => Promise<void>;
  fetchProductById: (id: string) => Promise<Product>;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  totalProducts: 0,
  newArrivals: [],
  featuredProducts: [],
  isLoading: false,
  lastFetched: null,
  lastFetchedNewArrivals: null,
  lastFetchedFeatured: null,
  filterIndex: [],
  lastFetchedFilterIndex: null,

  shopProducts: [],
  shopTotal: 0,
  shopPage: 0,
  shopFilters: {},
  shopPageSize: SHOP_PAGE_SIZE,
  shopHasMore: false,
  shopPriceMax: 0,
  shopLoading: false,
  shopLoadingMore: false,

  updateProduct: (product) =>
    set((state) => ({
      products: state.products.map((p) =>
        p.id === product.id ? product : p
      ),
    })),

  addProduct: (product) =>
    set((state) => ({
      products: [product, ...state.products],
    })),

  createProduct: async (data: any): Promise<Product> => {
    const product = await ProductService.create(data);
    get().addProduct(product);
    return product;
  },

  updateProductById: async (id: string, data: any): Promise<Product> => {
    const product = await ProductService.update(id, data);
    get().updateProduct(product);
    return product;
  },

  quickUpdateProduct: (id, data) =>
    optimisticUpdate<Product>(`product:${id}`, {
      read: () => get().products.find((p) => p.id === id),
      write: get().updateProduct,
      change: (product) => ({ ...product, ...data }),
      send: () => ProductService.update(id, data),
    }),

  deleteProductById: (id) =>
    optimisticRemove(
      id,
      () => get().products,
      (products) => set({ products }),
      () => ProductService.delete(id)
    ),

  fetchProductById: async (id: string): Promise<Product> => {
    return ProductService.getById(id);
  },

  fetchProducts: async (force = false, params) => {
    const state = get();

    // Cache for 5 minutes (skip cache if pagination params are active)
    if (
      !force &&
      !params &&
      state.products.length > 0 &&
      state.lastFetched &&
      Date.now() - state.lastFetched < 300000
    ) {
      return;
    }

    set({ isLoading: true });

    try {
      const data = await ProductService.getAllAdmin(params);

      if (data && typeof data === "object" && "items" in data) {
        set({
          products: data.items,
          totalProducts: data.total,
          lastFetched: Date.now(),
        });
      } else {
        const prodList = Array.isArray(data) ? data : [];
        set({
          products: prodList,
          totalProducts: prodList.length,
          lastFetched: Date.now(),
        });
      }
    } catch (error) {
      showLoadError(error);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchHomeSections: async () => {
    const state = get();

    const cacheValid =
      state.lastFetchedNewArrivals &&
      Date.now() - state.lastFetchedNewArrivals < 300000 &&
      state.lastFetchedFeatured &&
      Date.now() - state.lastFetchedFeatured < 300000;
    if (cacheValid) return;

    if (homeSectionsPromise) return homeSectionsPromise;

    set({ isLoading: true });

    homeSectionsPromise = (async () => {
      try {
        const data = await ProductService.getHomeSections();
        const now = Date.now();
        set({
          newArrivals: data.newArrivals,
          featuredProducts: data.featured,
          lastFetchedNewArrivals: now,
          lastFetchedFeatured: now,
        });
      } catch (error) {
        console.error("Failed to fetch home sections", error);
      } finally {
        set({ isLoading: false });
        homeSectionsPromise = null;
      }
    })();

    return homeSectionsPromise;
  },

  fetchFilterIndex: async () => {
    const { lastFetchedFilterIndex } = get();
    if (lastFetchedFilterIndex && Date.now() - lastFetchedFilterIndex < 300000) return;
    filterIndexPromise ??= ProductService.getFilterIndex()
      .then((filterIndex) => set({ filterIndex, lastFetchedFilterIndex: Date.now() }))
      .catch((error) => console.error("Failed to fetch filter index", error))
      .finally(() => { filterIndexPromise = null; });
    return filterIndexPromise;
  },

  // Adopt a page 1 that the server already rendered, so the first visit needs no fetch.
  seedShopProducts: (data, filters, pageSize) =>
    set({
      shopProducts: data.items,
      shopTotal: data.total,
      shopHasMore: data.hasMore,
      shopPriceMax: data.priceMax,
      shopFilters: filters,
      shopPage: 1,
      shopPageSize: pageSize,
      shopLoading: false,
    }),

  // Load the first page for the current filters (called when filters change).
  loadShopProducts: async (filters, pageSize = SHOP_PAGE_SIZE) => {
    set({ shopLoading: true, shopFilters: filters, shopPage: 1, shopPageSize: pageSize });
    try {
      const data = await fetchShopPage(filters, 1, pageSize);
      if (get().shopFilters !== filters) return; // newer filters were applied meanwhile
      set({
        shopProducts: data.items,
        shopTotal: data.total,
        shopHasMore: data.hasMore,
        shopPriceMax: data.priceMax || get().shopPriceMax,
      });
    } catch (error) {
      console.error("Failed to load shop products", error);
      if (get().shopFilters !== filters) return;
      set({ shopProducts: [], shopTotal: 0, shopHasMore: false });
    } finally {
      if (get().shopFilters === filters) set({ shopLoading: false });
    }
  },

  // Load the next page and append it (called on scroll).
  loadMoreShopProducts: async () => {
    const { shopLoading, shopLoadingMore, shopHasMore, shopPage, shopFilters, shopPageSize } = get();
    if (shopLoading || shopLoadingMore || !shopHasMore) return;

    const nextPage = shopPage + 1;
    set({ shopLoadingMore: true });
    try {
      const data = await fetchShopPage(shopFilters, nextPage, shopPageSize);
      if (get().shopFilters !== shopFilters) return;
      set((s) => ({
        shopProducts: [...s.shopProducts, ...data.items],
        shopTotal: data.total,
        shopPage: nextPage,
        shopHasMore: data.hasMore,
      }));
    } catch (error) {
      console.error("Failed to load more shop products", error);
    } finally {
      set({ shopLoadingMore: false });
    }
  },
}));
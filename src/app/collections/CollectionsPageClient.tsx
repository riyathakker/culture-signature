"use client";
import { COLLECTIONS_PAGE_SIZE, DEFAULT_PRICE_MAX } from "@/constants/constants";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/common/ProductCard";
import { RevealItem } from "@/components/common/Reveal";
import { FilterDrawer } from "@/components/shop/FilterDrawer";
import { ActiveFilterChips } from "@/components/shop/ActiveFilterChips";
import { ShopControls } from "@/components/shop/ShopControls";
import { ProductSkeleton } from "@/components/shop/ProductSkeleton";
import { useShopUrlState, useShopScrollRestore } from "@/hooks/useShopUrlState";
import { useProductStore, countShopProducts, type ShopSeed } from "@/store/productStore";
import type { DraftFilters } from "@/components/shop/FilterSidebar";
import { useShopListing } from "@/hooks/useShopListing";
import { ShopLoadMore } from "@/components/shop/ShopLoadMore";
import { useTranslation } from "@/context/TranslationContext";
import { HomePageContainer } from "@/components/common/HomePageContainer";
import { useSearchParams } from "next/navigation";

export function CollectionsPageClient({ initial }: { initial: ShopSeed | null }) {
  const { t } = useTranslation();

  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("search") ?? "";
  const {
    activeCategoryIds, setActiveCategoryIds,
    inStockOnly, setInStockOnly,
    hasDiscountOnly, setHasDiscountOnly,
    priceRange, setPriceRange,
    sortBy, setSortBy,
  } = useShopUrlState();

  // Price ceiling comes from the server (max price across the catalogue).
  const storePriceMax = useProductStore((s) => s.shopPriceMax);
  const filterIndex = useProductStore((s) => s.filterIndex);
  const priceMax = storePriceMax || initial?.priceMax || DEFAULT_PRICE_MAX;
  // Clamp the upper thumb so it never exceeds the real max once it loads.
  const priceLow = priceRange[0];
  const priceHigh = Math.min(priceRange[1], priceMax);

  // The filters sent to the API. An untouched upper thumb (>= priceMax) means
  // "no upper bound", so we leave maxPrice out in that case.
  const filters = {
    categoryIds: activeCategoryIds,
    search: searchQuery,
    minPrice: priceLow > 0 ? priceLow : undefined,
    maxPrice: priceHigh < priceMax ? priceHigh : undefined,
    inStock: inStockOnly,
    hasDiscount: hasDiscountOnly,
    sort: sortBy,
  };

  // Reload page 1 whenever the filters change (and on first mount). The JSON
  // key keeps this from firing on every render.
  const { shopProducts, shopTotal, shopHasMore, shopLoading, shopLoadingMore, loadMoreShopProducts } =
    useShopListing(initial, filters, COLLECTIONS_PAGE_SIZE);
  useShopScrollRestore(!shopLoading && shopProducts.length > 0);

  const sharedFilterProps = {
    showCategories: true,
    activeCategoryIds,
    onCategoryChange: setActiveCategoryIds,
    inStockOnly,
    onInStockChange: setInStockOnly,
    hasDiscountOnly,
    onHasDiscountChange: setHasDiscountOnly,
    priceRange: [priceLow, priceHigh] as [number, number],
    onPriceChange: setPriceRange,
    maxPrice: priceMax,
    filteredCount: shopTotal,
    countFor: (d: DraftFilters) =>
      countShopProducts(filterIndex, { ...filters, categoryIds: d.categoryIds, inStock: d.inStock, hasDiscount: d.hasDiscount, minPrice: d.minPrice, maxPrice: d.maxPrice }),
  };

  const clearFilters = () => {
    setActiveCategoryIds([]);
    setInStockOnly(false);
    setHasDiscountOnly(false);
    setPriceRange([0, priceMax]);
  };

  return (
    <HomePageContainer
      label={[{ label: t("nav.links.collections") }]}
    >
      <div className="space-y-8">
        <div className="flex items-center justify-between gap-3 border-b pb-4 lg:pb-6  ">
          <div className="flex items-center gap-3">
            <FilterDrawer {...sharedFilterProps} />
            <p className="hidden sm:inline-block text-spaced-bold text-muted-foreground whitespace-nowrap">
              {t(shopTotal === 1 ? "shop.showingOne" : "shop.showing").replace("{count}", shopTotal.toString())}
            </p>
          </div>
          <ShopControls sortBy={sortBy} onSortChange={setSortBy} />
        </div>

        <ActiveFilterChips
          categoryIds={activeCategoryIds}
          onCategoryChange={setActiveCategoryIds}
          inStockOnly={inStockOnly}
          onInStockChange={setInStockOnly}
          hasDiscountOnly={hasDiscountOnly}
          onHasDiscountChange={setHasDiscountOnly}
          priceRange={[priceLow, priceHigh]}
          onPriceChange={setPriceRange}
          maxPrice={priceMax}
        />

        {shopLoading ? (
          <div className="grid-gallery">
            {[...Array(6)].map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : shopProducts.length === 0 ? (
          <div className="py-32 text-center space-y-6">
            <p className="muted-italic text-lg">{t("shop.noMatches")}</p>
            <Button onClick={clearFilters} variant="luxuryOutline" className="h-auto px-8 py-3 text-sm uppercase tracking-[0.2em]">
              {t("shop.clearFilters")}
            </Button>
          </div>
        ) : (
          <>
            <div className="grid-gallery">
              {shopProducts.map((product, i) => (
                <RevealItem key={product.id} index={i}>
                  <ProductCard product={product} />
                </RevealItem>
              ))}
            </div>

            <ShopLoadMore
              shown={shopProducts.length}
              total={shopTotal}
              pageSize={COLLECTIONS_PAGE_SIZE}
              hasMore={shopHasMore}
              loading={shopLoadingMore}
              onLoadMore={loadMoreShopProducts}
            />
          </>
        )}
      </div>
    </HomePageContainer>
  );
}

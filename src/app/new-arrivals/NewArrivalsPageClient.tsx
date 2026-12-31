"use client";

import { DEFAULT_PRICE_MAX, NEW_ARRIVALS_LIMIT, SHOP_PAGE_SIZE } from "@/constants/constants";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/common/ProductCard";
import { PushToggle } from "@/components/common/PushToggle";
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
import { HomePageContainer } from "@/components/common/HomePageContainer";
import { useTranslation } from "@/context/TranslationContext";

export function NewArrivalsPageClient({ initial }: { initial: ShopSeed | null }) {
  const { t } = useTranslation();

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
  const priceLow = priceRange[0];
  const priceHigh = Math.min(priceRange[1], priceMax);

  // Filters sent to the API. New arrivals = newest first (the API's default),
  // which the sort control can still override.
  const filters = {
    categoryIds: activeCategoryIds,
    minPrice: priceLow > 0 ? priceLow : undefined,
    maxPrice: priceHigh < priceMax ? priceHigh : undefined,
    inStock: inStockOnly,
    hasDiscount: hasDiscountOnly,
    sort: sortBy,
    maxTotal: NEW_ARRIVALS_LIMIT,
  };

  // Reload page 1 whenever the filters change (and on first mount).
  const { shopProducts, shopTotal, shopHasMore, shopLoading, shopLoadingMore, loadMoreShopProducts } =
    useShopListing(initial, filters, SHOP_PAGE_SIZE);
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

  const hasActiveFilters =
    activeCategoryIds.length > 0 || inStockOnly || hasDiscountOnly || priceLow > 0 || priceHigh < priceMax;

  return (
    <HomePageContainer
      label={[{ label: t("nav.links.newArrivals") }]}
    >
      <div className="space-y-8">
        <div className="flex items-center justify-between gap-3 border-b pb-6">
          <div className="flex items-center gap-3">
            <FilterDrawer {...sharedFilterProps} />
            <p className="hidden sm:inline-block text-spaced-bold text-muted-foreground whitespace-nowrap">
              {t(shopTotal === 1 ? "shop.showingOne" : "shop.showing").replace("{count}", shopTotal.toString())}
            </p>
          </div>
          <ShopControls sortBy={sortBy} onSortChange={setSortBy} />
        </div>

        <PushToggle topic="new-arrivals" label={t("push.newArrivals.label")} onLabel={t("push.newArrivals.onLabel")} className="h-10 px-4" />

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
            {[...Array(4)].map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : shopProducts.length === 0 ? (
          <div className="py-32 text-center space-y-6">
            <p className="muted-italic text-lg">{t("home.newArrivals.empty")}</p>
            {hasActiveFilters && (
              <Button onClick={clearFilters} variant="luxuryOutline" className="h-auto px-8 py-3 text-sm uppercase tracking-[0.2em]">
                {t("shop.clearFilters")}
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="grid-gallery mb-0">
              {shopProducts.map((product, i) => (
                <RevealItem key={product.id} index={i}>
                  <ProductCard product={product} />
                </RevealItem>
              ))}
            </div>

            <ShopLoadMore
              shown={shopProducts.length}
              total={shopTotal}
              pageSize={SHOP_PAGE_SIZE}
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

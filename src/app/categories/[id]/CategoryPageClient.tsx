"use client";

import { ProductCard } from "@/components/common/ProductCard";
import { RevealItem } from "@/components/common/Reveal";
import { FilterDrawer } from "@/components/shop/FilterDrawer";
import { ShopControls } from "@/components/shop/ShopControls";
import { ProductSkeleton } from "@/components/shop/ProductSkeleton";
import { useEffect } from "react";
import { useParams } from "next/navigation";
import { HomePageContainer } from "@/components/common/HomePageContainer";
import { ROUTES } from "@/constants/routes";
import { useCategoryStore } from "@/store/categoryStore";
import { useProductStore, countShopProducts, type ShopSeed } from "@/store/productStore";
import { ActiveFilterChips } from "@/components/shop/ActiveFilterChips";
import type { DraftFilters } from "@/components/shop/FilterSidebar";
import { useShopListing } from "@/hooks/useShopListing";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { DEFAULT_PRICE_MAX, SHOP_PAGE_SIZE } from "@/constants/constants";
import { useShopUrlState, useShopScrollRestore } from "@/hooks/useShopUrlState";
import { useTranslation } from "@/context/TranslationContext";

export function CategoryPageClient({ initial, categoryName }: { initial: ShopSeed | null; categoryName?: string }) {
  const { id } = useParams();
  const { t } = useTranslation();
  const { categories, fetchCategories } = useCategoryStore();
  const {
    inStockOnly, setInStockOnly,
    hasDiscountOnly, setHasDiscountOnly,
    priceRange, setPriceRange,
    sortBy, setSortBy,
  } = useShopUrlState(false);
  const storePriceMax = useProductStore((s) => s.shopPriceMax);
  const filterIndex = useProductStore((s) => s.filterIndex);
  const priceMax = storePriceMax || initial?.priceMax || DEFAULT_PRICE_MAX;
  const priceLow = priceRange[0];
  const priceHigh = Math.min(priceRange[1], priceMax);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);
  const category = categories.find((c) => c.id === id) ?? null;
  const breadcrumbName = category?.name ?? categoryName ?? "";

  // Filters sent to the paginated API for this category.
  const filters = {
    categoryIds: id ? [id as string] : [],
    minPrice: priceLow > 0 ? priceLow : undefined,
    maxPrice: priceHigh < priceMax ? priceHigh : undefined,
    inStock: inStockOnly,
    hasDiscount: hasDiscountOnly,
    sort: sortBy,
  };

  const sharedFilterProps = {
    inStockOnly,
    onInStockChange: setInStockOnly,
    hasDiscountOnly,
    onHasDiscountChange: setHasDiscountOnly,
    priceRange: [priceLow, priceHigh] as [number, number],
    onPriceChange: setPriceRange,
    maxPrice: priceMax,
  };

  // Reload page 1 whenever the category, sort, or price range changes.
  const { shopProducts, shopTotal, shopHasMore, shopLoading, shopLoadingMore, loadMoreShopProducts } =
    useShopListing(initial, filters, SHOP_PAGE_SIZE);
  useShopScrollRestore(!shopLoading && shopProducts.length > 0);

  // Infinite scroll: load the next page when the sentinel nears the viewport.
  const sentinelRef = useInfiniteScroll(shopHasMore, shopProducts.length, loadMoreShopProducts);

  return (
    <HomePageContainer
      label={[{ label: t("common.categories"), href: ROUTES.CATEGORIES }, { label: breadcrumbName }]}
    >
      <div className="space-y-8">
        <div className="flex flex-row justify-between items-center gap-3 border-b border-muted-foreground/10 pb-6">
          <div className="flex items-center gap-4 flex-row">
            <FilterDrawer
              {...sharedFilterProps}
              filteredCount={shopTotal}
              countFor={(d: DraftFilters) =>
                countShopProducts(filterIndex, { ...filters, inStock: d.inStock, hasDiscount: d.hasDiscount, minPrice: d.minPrice, maxPrice: d.maxPrice })
              }
            />
            <p className="hidden sm:inline-block text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground">
              {t(shopTotal === 1 ? "shop.showingOne" : "shop.showing").replace("{count}", shopTotal.toString())}
            </p>
          </div>
          <ShopControls sortBy={sortBy} onSortChange={setSortBy} />
        </div>

        <ActiveFilterChips {...sharedFilterProps} categoryIds={[]} onCategoryChange={() => {}} />

        {shopLoading ? (
          <div className="grid-gallery">
            {[...Array(6)].map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : shopProducts.length === 0 ? (
          <div className="py-32 text-center space-y-6">
            <div className="w-16 h-16 bg-secondary/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-serif italic text-muted-foreground">?</span>
            </div>
            <p className="muted-italic text-xl">{t("shop.categoryEmpty")}</p>
            <button
              onClick={() => window.location.href = "/collections"}
              className="text-primary hover:text-primary/70 transition-colors text-sm uppercase tracking-[0.2em] font-bold border-b border-primary/30 pb-1 cursor-pointer"
            >
              {t("shop.exploreAll")}
            </button>
          </div>
        ) : (
          <>
            <div className="grid-gallery gap-x-8 gap-y-12">
              {shopProducts.map((product, i) => (
                <RevealItem key={product.id} index={i}>
                  <ProductCard product={product} />
                </RevealItem>
              ))}
            </div>

            {shopHasMore && (
              <div ref={sentinelRef} className={`flex justify-center ${shopLoadingMore ? "py-10" : "py-2"}`}>
                {shopLoadingMore && (
                  <span className="h-6 w-6 rounded-full border-2 border-muted-foreground/30 border-t-primary animate-spin" />
                )}
              </div>
            )}
          </>
        )}
      </div>
    </HomePageContainer>
  );
}

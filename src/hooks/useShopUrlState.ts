import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DEFAULT_PRICE_MAX } from "@/constants/constants";
import { parseShopQuery } from "@/lib/shopQuery";

/** Filter/sort state that lives in the page link, so it survives back, reload and sharing. */
export function useShopUrlState(withCategories = true) {
  const searchParams = useSearchParams();
  const [initial] = useState(() => parseShopQuery((k) => searchParams.get(k)));

  const [activeCategoryIds, setActiveCategoryIds] = useState<string[]>(withCategories ? initial.categoryIds : []);
  const [inStockOnly, setInStockOnly] = useState(initial.inStock);
  const [hasDiscountOnly, setHasDiscountOnly] = useState(initial.hasDiscount);
  const [priceRange, setPriceRange] = useState<[number, number]>([initial.minPrice ?? 0, initial.maxPrice ?? DEFAULT_PRICE_MAX]);
  const [sortBy, setSortBy] = useState(initial.sort);

  const [minP, maxP] = priceRange;
  const catKey = activeCategoryIds.join(",");
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const set = (k: string, v: string | null) => (v ? params.set(k, v) : params.delete(k));
    if (withCategories) set("categories", catKey);
    set("inStock", inStockOnly ? "1" : null);
    set("discount", hasDiscountOnly ? "1" : null);
    set("minPrice", minP > 0 ? String(minP) : null);
    set("maxPrice", maxP < DEFAULT_PRICE_MAX ? String(maxP) : null);
    set("sort", sortBy !== "newest" ? sortBy : null);
    const qs = params.toString();
    const url = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    if (url !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(window.history.state, "", url);
  }, [withCategories, catKey, inStockOnly, hasDiscountOnly, minP, maxP, sortBy]);

  return {
    activeCategoryIds, setActiveCategoryIds,
    inStockOnly, setInStockOnly,
    hasDiscountOnly, setHasDiscountOnly,
    priceRange, setPriceRange,
    sortBy, setSortBy,
  };
}

const FLAG = "shop-scroll-restore";

/** Remembers scroll when a product is opened and restores it once the listing is back. */
export function useShopScrollRestore(ready: boolean) {
  const restored = useRef(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.('a[href^="/product"]')) return;
      sessionStorage.setItem(FLAG, JSON.stringify({ url: window.location.pathname + window.location.search, y: window.scrollY }));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useLayoutEffect(() => {
    if (!ready || restored.current) return;
    restored.current = true;
    const raw = sessionStorage.getItem(FLAG);
    if (!raw) return;
    sessionStorage.removeItem(FLAG);
    const { url, y } = JSON.parse(raw);
    if (url !== window.location.pathname + window.location.search) return;
    let tries = 0;
    const apply = () => {
      if (url !== window.location.pathname + window.location.search) return;
      window.scrollTo(0, y);
      if (Math.abs(window.scrollY - y) > 2 && tries++ < 30) requestAnimationFrame(apply);
    };
    apply();
  }, [ready]);
}

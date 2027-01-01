"use client";

import Link from "next/link";
import { ProductCard } from "@/components/common/ProductCard";
import { BagSuggestions } from "@/components/cart/BagSuggestions";
import { ACCOUNT_WISHLIST_COUNT } from "@/constants/constants";
import { ROUTES } from "@/constants/routes";
import { useTranslation } from "@/context/TranslationContext";
import { cn } from "@/lib/utils";
import { useWishlistStore } from "@/store/wishlistStore";

/** One row: 4, 5 or 6 small cards depending on the screen. */
const ROW_CLASS = "md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6";

/** Shows saved pieces, or suggestions when nothing is saved. */
export function AccountPicks() {
  const { t } = useTranslation();
  const { items, isLoading } = useWishlistStore();

  if (items.length === 0) return isLoading ? null : <BagSuggestions gridClassName={ROW_CLASS} />;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-heading text-xl">{t("account.overview.wishlistTitle")}</h3>
        <Link href={ROUTES.WISHLIST} className="text-sm text-primary hover:underline">{t("common.viewAll")}</Link>
      </div>
      <div className={cn("grid gap-4 max-xl:[&>*:nth-child(n+5)]:hidden max-2xl:[&>*:nth-child(n+6)]:hidden", ROW_CLASS)}>
        {items.slice(0, ACCOUNT_WISHLIST_COUNT).map((product) => (
          <ProductCard key={product.id} product={product} quickAdd />
        ))}
      </div>
    </section>
  );
}

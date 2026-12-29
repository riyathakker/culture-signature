"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/types";
import { ProductCard } from "@/components/common/ProductCard";
import { useWishlistStore } from "@/store/wishlistStore";
import { useSession } from "next-auth/react";
import { Heart } from "lucide-react";
import { HomePageContainer } from "@/components/common/HomePageContainer";
import { ProductGridSkeleton } from "@/components/shop/ProductSkeleton";
import { EmptyState } from "@/components/common/EmptyState";
import { ROUTES } from "@/constants/routes";
import { useTranslation } from "@/context/TranslationContext";

export default function WishlistPage() {
  const { data: session, status } = useSession();
  const { items, fetchWishlist, isLoading } = useWishlistStore();
  const { t } = useTranslation();

  useEffect(() => {
    if (session?.user) fetchWishlist();
  }, [session?.user]);

  // Cards you un-heart stay on the page (heart goes empty) so the click can be undone;
  // they drop off the next time you open the wishlist.
  const [shown, setShown] = useState<Product[]>(items);
  useEffect(() => {
    setShown((prev) => {
      const known = new Set(prev.map((p) => p.id));
      const added = items.filter((p) => !known.has(p.id));
      return added.length ? [...prev, ...added] : prev;
    });
  }, [items]);

  return (
    <HomePageContainer label={[{ label: t("wishlist.breadcrumb") }]}>
      {shown.length === 0 && (isLoading || status === "loading") ? (
        <ProductGridSkeleton count={4} />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={t("wishlist.emptyTitle")}
          description={t("wishlist.emptyDescription")}
          action={{ label: t("wishlist.explore"), href: ROUTES.COLLECTIONS }}
        />
      ) : (
        <div className="grid-gallery animate-in fade-in duration-700">
          {shown.map((product) => (
            <ProductCard key={product.id} product={product} variant="wishlist" />
          ))}
        </div>
      )}
    </HomePageContainer>
  );
}

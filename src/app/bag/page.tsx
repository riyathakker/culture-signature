"use client";

import { useCartStore, cartLineKey } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { CartItem } from "@/components/cart/CartItem";
import { CartSummary } from "@/components/cart/CartSummary";
import { BagSuggestions } from "@/components/cart/BagSuggestions";
import { FreeShippingBanner } from "@/components/cart/FreeShippingBanner";
import { ShoppingBag, ArrowLeft, Heart } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HomePageContainer } from "@/components/common/HomePageContainer";
import { EmptyState } from "@/components/common/EmptyState";
import { CartSkeleton } from "@/components/account/AccountSkeletons";
import { useTranslation } from "@/context/TranslationContext";
import { useSession } from "next-auth/react";
import { useSettled } from "@/hooks/useSettled";
import { ROUTES } from "@/constants/routes";

export default function BagPage() {
  const { items, clearCart, removeItem, isLoading } = useCartStore();
  const { addItem: addToWishlist, isInWishlist } = useWishlistStore();
  const { status } = useSession();
  const settled = useSettled(isLoading || status === "loading");
  const { t } = useTranslation();

  const toWishlist = async (item: (typeof items)[number]) => {
    if (isInWishlist(item.id)) return;
    await addToWishlist({
      id: item.id,
      name: item.name,
      price: item.price,
      discount: 0,
      stock: item.stock,
      images: [item.image],
      categoryId: "",
      category: { id: "", name: "", description: null, createdAt: new Date() },
      isFeatured: false,
      isDeleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      description: null,
      reviews: [],
    });
  };

  const handleMoveAllToWishlist = async () => {
    await Promise.all([...items.map(toWishlist), clearCart()]);
  };

  const handleMoveToWishlist = async (item: (typeof items)[number]) => {
    await Promise.all([toWishlist(item), removeItem(item.id, item.color)]);
  };

  return (
    <HomePageContainer
      label={[{ label: t("cart.page.title") }]}
    >
      {!settled && items.length === 0 ? (
        <CartSkeleton />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={t("cart.page.emptyTitle")}
          description={t("cart.page.emptyDescription")}
          action={{ label: t("cart.page.browseCollection"), href: ROUTES.COLLECTIONS }}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-10">
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-2 md:space-y-4">
            <div className="flex flex-row items-center justify-between gap-4">
              <Link href={ROUTES.COLLECTIONS} className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] font-bold text-muted-foreground hover:text-primary transition-colors shrink-0">
                <ArrowLeft className="w-4 h-4" /> {t("cart.page.continueShopping")}
              </Link>
              <Button variant="ghost" onClick={handleMoveAllToWishlist} className="gap-2 text-spaced-bold font-bold text-muted-foreground text-[10px] shrink-0">
                <Heart className="w-4 h-4" /> {t("cart.page.moveToWishlist")}
              </Button>
            </div>
            <FreeShippingBanner />
            <div className="rounded-xl border border-border/10 bg-secondary/30 shadow-luxury divide-y divide-border/50">
              {items.map((item) => (
                <CartItem key={cartLineKey(item.id, item.color)} item={item} variant="page" onMoveToWishlist={() => handleMoveToWishlist(item)} />
              ))}
            </div>
            <BagSuggestions />
          </div>

          <div className="lg:col-span-1">
            <CartSummary />
          </div>
        </div>
      )}
    </HomePageContainer>
  );
}

"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useSession } from "next-auth/react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { CartItem } from "@/components/cart/CartItem";
import { FreeShippingBanner } from "@/components/cart/FreeShippingBanner";
import { useCartStore, cartLineKey } from "@/store/cartStore";
import { useTranslation } from "@/context/TranslationContext";
import { ROUTES } from "@/constants/routes";

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const { items } = useCartStore();
  const { data: session } = useSession();
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const checkoutHref = session?.user
    ? ROUTES.CHECKOUT
    : `${ROUTES.AUTH.LOGIN}?callbackUrl=${encodeURIComponent(ROUTES.CHECKOUT)}`;

  useEffect(() => {
    onOpenChange(false);
  }, [pathname, onOpenChange]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-[80%] data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="border-b border-border/50 p-4 pr-12">
          <SheetTitle className="text-lg">{t("cart.drawer.title", { count: itemCount })}</SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            <div className="space-y-1">
              <p className="font-heading text-lg">{t("cart.page.emptyTitle")}</p>
              <p className="text-sm text-muted-foreground">{t("cart.page.emptyDescription")}</p>
            </div>
            <Link href={ROUTES.COLLECTIONS}>
              <Button className="uppercase tracking-[0.2em] text-xs">{t("cart.page.browseCollection")}</Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              <FreeShippingBanner />
              <div className="rounded-xl border border-border/10 bg-secondary/30 shadow-luxury divide-y divide-border/50">
                {items.map((item) => (
                  <CartItem key={cartLineKey(item.id, item.color)} item={item} />
                ))}
              </div>
            </div>
            <div className="space-y-3 border-t border-border/50 p-4">
              <div className="flex items-center justify-between">
                <span>{t("cart.summary.subtotal")}</span>
                <span className="font-medium">₹{subtotal.toLocaleString()}</span>
              </div>
              <Link href={checkoutHref} className="block">
                <Button className="h-12 w-full text-xs uppercase tracking-[0.2em]">
                  {t("cart.drawer.checkout")} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

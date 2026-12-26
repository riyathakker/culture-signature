"use client";

import { Truck } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD } from "@/constants/constants";
import { useTranslation } from "@/context/TranslationContext";
import { useCartStore } from "@/store/cartStore";

export function FreeShippingBanner() {
  const { t } = useTranslation();
  const { items, getDiscountAmount } = useCartStore();
  const netAmount = items.reduce((acc, item) => acc + item.price * item.quantity, 0) - getDiscountAmount();
  if (netAmount <= 0) return null;

  const unlocked = netAmount >= FREE_SHIPPING_THRESHOLD;
  return (
    <div className="rounded-xl bg-section-tint px-4 py-3 space-y-2">
      <p className="flex items-center gap-2 text-xs text-foreground">
        <Truck className="w-4 h-4 text-primary shrink-0" />
        {unlocked
          ? t("cart.summary.freeShippingUnlocked")
          : t("cart.summary.freeShippingAdd", { amount: (FREE_SHIPPING_THRESHOLD - netAmount).toLocaleString("en-IN") })}
      </p>
      <div className="h-0.5 w-full overflow-hidden rounded-full bg-border/60">
        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${Math.min(100, (netAmount / FREE_SHIPPING_THRESHOLD) * 100)}%` }} />
      </div>
    </div>
  );
}

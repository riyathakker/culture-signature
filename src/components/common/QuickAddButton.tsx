"use client";

import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { QuantitySelector } from "@/components/common/QuantitySelector";
import { useTranslation } from "@/context/TranslationContext";
import { useCartStore } from "@/store/cartStore";
import type { Product } from "@/types";

export function QuickAddButton({ product }: { product: Product }) {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const { items, addItem, updateQuantity, removeItem } = useCartStore();

  if ((session?.user as { role?: string } | undefined)?.role === "ADMIN") return null;

  const cartItem = items.find((i) => i.id === product.id && !i.color);

  if (cartItem) {
    return (
      <QuantitySelector
        quantity={cartItem.quantity}
        max={product.stock}
        onUpdate={(qty) => (qty === 0 ? removeItem(product.id) : updateQuantity(product.id, qty))}
        size="sm"
        className="h-6 w-15 md:h-7 md:w-16 shrink-0 rounded-md border-primary/40 text-primary [&_button]:w-5"
      />
    );
  }

  const handleAdd = () => {
    addItem({
      id: product.id,
      name: product.name,
      description: product.description || "",
      price: product.price - (product.discount || 0),
      quantity: 1,
      image: product.images?.[0] || "",
      stock: product.stock,
      color: "",
      colorHex: "",
    });
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleAdd}
      className="h-6 px-2 text-[10px] md:h-7 md:px-2.5 md:text-[0.8rem] shrink-0 border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground"
    >
      {t("cart.page.suggestions.add")}
    </Button>
  );
}

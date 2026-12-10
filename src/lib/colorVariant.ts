import type { CSSProperties } from "react";
import type { ColorVariant } from "@/types";

export function swatchStyle(hex: string, hex2?: string | null): CSSProperties {
  if (hex2) {
    return { background: `linear-gradient(135deg, ${hex} 0 50%, ${hex2} 50% 100%)` };
  }
  return { backgroundColor: hex };
}

type PricingProduct = {
  price: number;
  discount?: number | null;
  stock: number;
  images: string[];
  colors?: unknown;
};

export type ResolvedVariant = {
  /** Net unit price (product price minus discount); identical for every color. */
  price: number;
  /** Gross unit price before discount. */
  basePrice: number;
  /** Available stock (product-level, shared by all colors). */
  stock: number;
  /** Primary image for the selected color (or the product). */
  image: string;
  /** Selected color's hex, if any. */
  colorHex: string;
  /** Whether the product defines any color variants. */
  hasVariants: boolean;
};

/**
 * Resolves the display image/hex for a product given a selected color.
 * Price, discount and stock are product-level and the same across all colors.
 */
export function resolveVariant(
  product: PricingProduct,
  color?: string | null
): ResolvedVariant {
  const colors = Array.isArray(product.colors)
    ? (product.colors as ColorVariant[])
    : [];
  const variant = color ? colors.find((c) => c.name === color) : undefined;

  return {
    price: product.price - (product.discount || 0),
    basePrice: product.price,
    stock: product.stock,
    image: variant?.images?.[0] || product.images?.[0] || "",
    colorHex: variant?.hex ?? "",
    hasVariants: colors.length > 0,
  };
}

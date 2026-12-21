import { NEW_ARRIVALS_LIMIT, SHOP_PAGE_SIZE } from "@/constants/constants";
import { getShopPage } from "@/lib/catalog";
import type { ShopSeed } from "@/store/productStore";
import { NewArrivalsPageClient } from "./NewArrivalsPageClient";

export default async function NewArrivalsPage() {
  // Fetched on the server so the product grid is in the HTML crawlers receive.
  let initial: ShopSeed | null = null;
  try {
    const result = await getShopPage({
      page: 1,
      pageSize: SHOP_PAGE_SIZE,
      categoryIds: [],
      minPrice: null,
      maxPrice: null,
      inStock: false,
      hasDiscount: false,
      sort: "newest",
      maxTotal: NEW_ARRIVALS_LIMIT,
    });
    initial = result as unknown as ShopSeed;
  } catch (error) {
    console.error("[NEW_ARRIVALS_DATA]", error);
  }

  return <NewArrivalsPageClient initial={initial} />;
}

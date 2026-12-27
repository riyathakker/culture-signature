import { NEW_ARRIVALS_LIMIT, SHOP_PAGE_SIZE } from "@/constants/constants";
import { getShopPage } from "@/lib/catalog";
import { queryFromSearchParams } from "@/lib/shopQuery";
import type { ShopSeed } from "@/store/productStore";
import { NewArrivalsPageClient } from "./NewArrivalsPageClient";

export default async function NewArrivalsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = queryFromSearchParams(await searchParams);
  // Fetched on the server so the product grid is in the HTML crawlers receive.
  let initial: ShopSeed | null = null;
  try {
    const result = await getShopPage({
      page: 1,
      pageSize: SHOP_PAGE_SIZE,
      ...q,
      maxTotal: NEW_ARRIVALS_LIMIT,
    });
    initial = result as unknown as ShopSeed;
  } catch (error) {
    console.error("[NEW_ARRIVALS_DATA]", error);
  }

  return <NewArrivalsPageClient initial={initial} />;
}

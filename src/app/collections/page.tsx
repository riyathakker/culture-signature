import { COLLECTIONS_PAGE_SIZE } from "@/constants/constants";
import { getShopPage } from "@/lib/catalog";
import { queryFromSearchParams } from "@/lib/shopQuery";
import type { ShopSeed } from "@/store/productStore";
import { CollectionsPageClient } from "./CollectionsPageClient";

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const search = sp.search;
  const q = queryFromSearchParams(sp);

  // Fetched on the server so the product grid is in the HTML crawlers receive.
  // On failure the client falls back to its own fetch.
  let initial: ShopSeed | null = null;
  try {
    const result = await getShopPage({
      page: 1,
      pageSize: COLLECTIONS_PAGE_SIZE,
      ...q,
      search: typeof search === "string" ? search : "",
    });
    initial = result as unknown as ShopSeed;
  } catch (error) {
    console.error("[COLLECTIONS_DATA]", error);
  }

  return <CollectionsPageClient initial={initial} />;
}

"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/TranslationContext";

interface ShopLoadMoreProps {
  shown: number;
  total: number;
  pageSize: number;
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
}

/** "You've seen X of Y" + a Load more button. Nothing is fetched until it's clicked. */
export function ShopLoadMore({ shown, total, pageSize, hasMore, loading, onLoadMore }: ShopLoadMoreProps) {
  const { t } = useTranslation();

  // Everything fits on the first page — no need for a footer.
  if (!hasMore && total <= pageSize) return null;

  const message = hasMore
    ? t("shop.seenCount").replace("{shown}", String(shown)).replace("{total}", String(total))
    : t("shop.seenAll").replace("{total}", String(total));

  return (
    <div className="flex flex-col items-center gap-4 pt-4 pb-2">
      <p className="text-spaced-bold text-muted-foreground text-center">{message}</p>
      {hasMore && (
        <Button
          onClick={onLoadMore}
          disabled={loading}
          variant="luxuryOutline"
          className="h-auto px-8 py-3 text-sm uppercase tracking-[0.2em]"
        >
          {loading ? (
            <span className="h-4 w-4 rounded-full border-2 border-current/30 border-t-current animate-spin" />
          ) : (
            t("shop.loadMore")
          )}
        </Button>
      )}
    </div>
  );
}

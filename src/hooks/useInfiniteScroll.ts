import { useEffect, useRef } from "react";

/** Loads more items when the bottom of the list comes near. */
export function useInfiniteScroll(
  hasMore: boolean,
  itemCount: number,
  onLoadMore: () => void
) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hasMore) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) onLoadMore(); },
      { rootMargin: "400px 0px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, itemCount, onLoadMore]);

  return sentinelRef;
}

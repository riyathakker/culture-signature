import { Container } from "@/components/layout/Container";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="aspect-[3/4] w-full rounded-sm" />
      <div className="space-y-2">
        <Skeleton className="h-3 w-1/4" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid-gallery">
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
}

/** Whole listing page (breadcrumb, filter bar, grid) while the server responds. */
export function ShopPageSkeleton() {
  return (
    <Container className="pb-10">
      <Skeleton className="my-4 h-4 w-40" />
      <div className="mb-8 flex items-center justify-between border-b pb-6">
        <Skeleton className="h-10 w-28" />
        <Skeleton className="h-10 w-36" />
      </div>
      <ProductGridSkeleton />
    </Container>
  );
}

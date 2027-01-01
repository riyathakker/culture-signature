import { Container } from "@/components/layout/Container";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Same size as ProductCard. */
export function ProductSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[3/4] w-full rounded-lg" />
      <div className="py-2">
        <div className="flex h-5 items-center md:h-7">
          <Skeleton className="h-4 w-3/4 md:h-5" />
        </div>
        <div className="flex h-5 items-center md:h-6">
          <Skeleton className="h-4 w-1/3" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 12, className }: { count?: number; className?: string }) {
  return (
    <div className={cn("grid-gallery", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
}

/** Whole listing page (breadcrumb, filter bar, grid) while the server responds. */
export function ShopPageSkeleton({ gridClassName }: { gridClassName?: string }) {
  return (
    <Container className="pb-10">
      <Skeleton className="my-4 h-4 w-40" />
      <div className="mb-8 flex items-center justify-between border-b pb-6">
        <Skeleton className="h-10 w-28" />
        <Skeleton className="h-10 w-36" />
      </div>
      <ProductGridSkeleton className={gridClassName} />
    </Container>
  );
}

/** Same grid as the categories page. */
export function CategoryGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6 lg:gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i}>
          <Skeleton className="mb-3 aspect-[4/5] w-full rounded-lg" />
          <Skeleton className="mb-1 h-5 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}

import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function OrdersSkeleton() {
  return (
    <>
      <div className="hidden overflow-hidden rounded-sm border sm:block">
        <div className="h-14 bg-secondary/20" />
        <div className="divide-y">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex h-20 items-center justify-between gap-4 px-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-28" />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3 sm:hidden">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded-sm" />
        ))}
      </div>
    </>
  );
}

export function OrderDetailSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-24 w-full rounded-sm" />
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-20 w-full rounded-sm" />
        <Skeleton className="h-20 w-full rounded-sm" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-32 w-full rounded-sm" />
        <Skeleton className="h-40 w-full rounded-sm" />
      </div>
    </div>
  );
}

export function AddressesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-4">
      <Skeleton className="h-44 w-full rounded-sm md:h-48" />
      <Skeleton className="h-44 w-full rounded-sm md:h-48" />
    </div>
  );
}

export function AccountOverviewSkeleton({ showAddresses = true }: { showAddresses?: boolean }) {
  return (
    <>
    {showAddresses && (
      <div className="hidden space-y-6 lg:block">
        <Skeleton className="h-30 w-full rounded-xl" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-6">
            <Skeleton className="h-72 w-full rounded-xl" />
            <Skeleton className="h-60 w-full rounded-xl" />
          </div>
          <div className="grid grid-cols-2 gap-6 xl:grid-cols-1">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        </div>
      </div>
    )}
    <div className={cn("space-y-6 md:space-y-12", showAddresses && "lg:hidden")}>
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <div className="grid-split">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-40" />
            </div>
          ))}
        </div>
      </div>
      {showAddresses && (
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <AddressesSkeleton />
        </div>
      )}
    </div>
    </>
  );
}

export function CartSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:gap-10 lg:grid-cols-3">
      <div className="space-y-2 md:space-y-4 lg:col-span-2">
        <div className="flex h-8 items-center justify-between gap-4">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-[50px] w-full rounded-xl" />
        <div className="divide-y divide-border/50 rounded-xl border border-border/10 bg-secondary/30 shadow-luxury">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex gap-3 p-3 md:gap-4 md:p-5">
              <Skeleton className="h-24 w-20 shrink-0 rounded-sm md:h-28 md:w-24" />
              <div className="flex-1 space-y-3 py-1">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-8 w-28" />
              </div>
              <Skeleton className="h-5 w-16" />
            </div>
          ))}
        </div>
      </div>
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  );
}

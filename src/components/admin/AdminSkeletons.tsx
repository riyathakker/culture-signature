import { Skeleton } from "@/components/ui/skeleton";

const CARD_CLASS = "rounded-xl border border-border/50 bg-background p-5 md:p-6";

function FieldSkeleton({ inputClassName = "h-12" }: { inputClassName?: string }) {
  return (
    <div className="space-y-2">
      <Skeleton className="h-4 w-28" />
      <Skeleton className={`w-full ${inputClassName}`} />
    </div>
  );
}

export function AdminOverviewSkeleton() {
  return (
    <div className="space-y-10">
      <Skeleton className="h-12 w-44" />
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-40 w-full rounded-sm" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-80 w-full rounded-sm" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-7 w-40" />
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[74px] w-full rounded-sm" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ProductFormSkeleton() {
  return (
    <div className="space-y-5">
      <Skeleton className="size-9 rounded-full" />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className={`${CARD_CLASS} space-y-4`}>
          <Skeleton className="h-7 w-24" />
          <Skeleton className="h-56 w-full" />
        </div>
        <div className={`${CARD_CLASS} space-y-4`}>
          <FieldSkeleton />
          <FieldSkeleton />
          <div className="grid grid-cols-2 gap-4">
            <FieldSkeleton />
            <FieldSkeleton />
          </div>
          <FieldSkeleton />
          <FieldSkeleton inputClassName="h-28" />
        </div>
      </div>
    </div>
  );
}

export function ExhibitionsSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-[74px] w-full rounded-none" />
      ))}
    </div>
  );
}

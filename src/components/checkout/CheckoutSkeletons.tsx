import { Container } from "@/components/layout/Container";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function FieldSkeleton({ className, inputClassName = "h-10" }: { className?: string; inputClassName?: string }) {
  return (
    <div className={cn("space-y-2", className)}>
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className={cn("w-full", inputClassName)} />
    </div>
  );
}

/** State, city and PIN code fields. */
export function LocationSkeleton({ inlineRow = false }: { inlineRow?: boolean }) {
  return (
    <div className={cn("grid grid-cols-2 gap-4", inlineRow && "sm:grid-cols-3")}>
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton className={cn("col-span-2", inlineRow && "sm:col-span-1")} />
    </div>
  );
}

export function CheckoutPageSkeleton() {
  return (
    <Container className="pb-10">
      <Skeleton className="my-4 h-4 w-40" />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="rounded-xl border border-border/10 bg-secondary/30 p-6 shadow-luxury md:p-8 lg:col-span-2 lg:self-start">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <FieldSkeleton inputClassName="h-12" />
            <FieldSkeleton inputClassName="h-12" />
            <FieldSkeleton className="md:col-span-2" inputClassName="h-12" />
            <div className="md:col-span-2">
              <LocationSkeleton inlineRow />
            </div>
          </div>
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    </Container>
  );
}

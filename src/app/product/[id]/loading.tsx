import { Container } from "@/components/layout/Container";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductLoading() {
  return (
    <Container className="pb-10">
      <Skeleton className="my-4 h-4 w-48" />
      <div className="flex flex-col gap-6 lg:flex-row lg:gap-12">
        <Skeleton className="aspect-square w-full lg:flex-1" />
        <div className="flex-1 space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-20 w-full" />
          <div className="flex gap-3">
            <Skeleton className="h-12 flex-1" />
            <Skeleton className="h-12 flex-1" />
          </div>
        </div>
      </div>
    </Container>
  );
}

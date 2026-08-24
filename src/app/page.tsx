import { Suspense } from "react";
import { Marketplace } from "@/components/market/marketplace";
import { ListingGridSkeleton } from "@/components/states/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div>
          <Skeleton className="h-8 w-56" />
          <Skeleton className="mt-3 h-4 w-80" />
          <Skeleton className="mt-6 h-12 w-full rounded-2xl" />
          <div className="mt-6">
            <ListingGridSkeleton />
          </div>
        </div>
      }
    >
      <Marketplace />
    </Suspense>
  );
}

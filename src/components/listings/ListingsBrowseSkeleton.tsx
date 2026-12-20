import { Skeleton } from "@/components/dashboard/TableSkeleton";
import ListingCardSkeleton from "@/components/listings/ListingCardSkeleton";

const CARD_COUNT = 8;

const GRID_CLASS =
  "grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

/**
 * Full-page loading placeholder for /listings (also used as the route-level
 * Suspense fallback while the search query is resolved).
 */
export default function ListingsBrowseSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading listings"
      className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16"
    >
      <span className="sr-only">Loading listings…</span>

      <div className="max-w-2xl space-y-4">
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-10 w-4/5 rounded-xl" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>

      <Skeleton className="mt-8 h-12 w-full max-w-3xl rounded-full" />

      <div aria-hidden="true" className={`mt-10 ${GRID_CLASS}`}>
        {Array.from({ length: CARD_COUNT }, (_, index) => (
          <ListingCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

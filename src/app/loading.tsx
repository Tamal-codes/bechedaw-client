import { Skeleton } from "@/components/dashboard/TableSkeleton";
import ListingCardSkeleton from "@/components/listings/ListingCardSkeleton";

const CARD_COUNT = 8;

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading page"
      className="flex min-h-svh flex-col bg-mist"
    >
      <span className="sr-only">Loading…</span>

      {/* Utility strip skeleton */}
      <div aria-hidden="true" className="bg-brand-950">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <span className="block h-2.5 w-44 animate-pulse rounded-full bg-white/20 sm:w-56" />
          <div className="hidden items-center gap-4 sm:flex">
            <span className="block h-2.5 w-20 animate-pulse rounded-full bg-white/20" />
            <span className="block h-2.5 w-16 animate-pulse rounded-full bg-white/20" />
          </div>
        </div>
      </div>

      {/* Navbar skeleton */}
      <div
        aria-hidden="true"
        className="border-b border-slate-200/70 bg-white/90 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex shrink-0 items-center gap-2.5">
            <Skeleton className="size-11 rounded-2xl bg-brand-50" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-2 w-20" />
            </div>
          </div>

          <div className="ml-4 hidden items-center gap-2 lg:flex">
            <Skeleton className="h-9 w-16" />
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-9 w-16" />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Skeleton className="hidden h-10 w-56 sm:block" />
            <Skeleton className="hidden h-10 w-16 md:block" />
            <Skeleton className="size-10" />
          </div>
        </div>
      </div>

      {/* Page skeleton */}
      <main
        aria-hidden="true"
        className="relative mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16"
      >
        <div className="max-w-2xl space-y-4">
          <Skeleton className="h-6 w-36 bg-brand-100" />
          <Skeleton className="h-10 w-4/5 rounded-xl" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>

        <Skeleton className="mt-8 h-12 w-full max-w-3xl" />

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: CARD_COUNT }, (_, index) => (
            <ListingCardSkeleton key={index} />
          ))}
        </div>
      </main>
    </div>
  );
}

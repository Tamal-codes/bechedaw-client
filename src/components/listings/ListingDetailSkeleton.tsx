import { Skeleton } from "@/components/dashboard/TableSkeleton";
import { panelClass } from "@/components/dashboard/styles";
import { cn } from "@/lib/format";

/**
 * Loading placeholder for the public listing detail page, mirroring the
 * two-column gallery + details layout.
 */
export default function ListingDetailSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading listing"
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]"
    >
      <span className="sr-only">Loading listing details…</span>

      <div className={cn(panelClass, "overflow-hidden p-3 sm:p-4")}>
        <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
        <div className="mt-3 flex gap-2">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="size-16 rounded-xl sm:size-20" />
          ))}
        </div>
      </div>

      <div className={cn(panelClass, "p-5 sm:p-7")}>
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="mt-4 h-8 w-5/6 rounded-lg" />
        <Skeleton className="mt-2 h-8 w-1/2 rounded-lg" />

        <div className="mt-4 flex gap-4">
          <Skeleton className="h-4 w-28 rounded-full" />
          <Skeleton className="h-4 w-32 rounded-full" />
        </div>

        <Skeleton className="mt-6 h-9 w-40 rounded-lg" />

        <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5">
          <Skeleton className="h-4 w-24 rounded-full" />
          <Skeleton className="h-3.5 w-full rounded-full" />
          <Skeleton className="h-3.5 w-full rounded-full" />
          <Skeleton className="h-3.5 w-3/4 rounded-full" />
        </div>

        <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-11 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-16 rounded-full" />
              <Skeleton className="h-4 w-32 rounded-full" />
            </div>
          </div>
        </div>

        <Skeleton className="mt-6 h-12 w-full rounded-full" />
        <Skeleton className="mx-auto mt-4 h-3 w-2/3 rounded-full" />
      </div>
    </div>
  );
}

import { Skeleton } from "@/components/dashboard/TableSkeleton";
import { panelClass } from "@/components/dashboard/styles";
import { cn } from "@/lib/format";

export default function CheckoutSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading checkout"
      className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]"
    >
      <span className="sr-only">Loading secure checkout…</span>

      <div className={cn(panelClass, "overflow-hidden")}>
        <Skeleton className="aspect-[16/10] w-full rounded-none" />
        <div className="space-y-4 p-5 sm:p-6">
          <Skeleton className="h-3 w-24 rounded-full" />
          <Skeleton className="h-6 w-4/5 rounded-lg" />
          <div className="flex gap-4">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3.5 w-28" />
          </div>
          <div className="flex items-end justify-between border-t border-slate-100 pt-5">
            <div className="space-y-2">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-7 w-32 rounded-lg" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <Skeleton className="h-16 w-full rounded-2xl" />
        </div>
      </div>

      <div className={cn(panelClass, "p-5 sm:p-6 lg:p-7")}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-3">
            <Skeleton className="h-3 w-28 rounded-full" />
            <Skeleton className="h-7 w-3/4 rounded-lg" />
            <Skeleton className="h-3.5 w-full rounded-full" />
          </div>
          <Skeleton className="size-10 shrink-0 rounded-2xl" />
        </div>

        <div className="mt-7 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            {[0, 1].map((item) => (
              <div key={item} className="space-y-2.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-12 w-full rounded-2xl" />
              </div>
            ))}
          </div>
          <div className="space-y-2.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
          <div className="space-y-2.5">
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-12 w-full rounded-2xl" />
          </div>
          <div className="space-y-2.5">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}

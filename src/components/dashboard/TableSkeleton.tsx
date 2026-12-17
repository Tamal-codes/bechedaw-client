import { cn } from "@/lib/format";

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("block animate-pulse rounded-full bg-slate-100", className)}
    />
  );
}

type TableSkeletonProps = {
  rows?: number;
  columns?: number;
  className?: string;
};

export default function TableSkeleton({
  rows = 5,
  columns = 6,
  className,
}: TableSkeletonProps) {
  const safeColumns = Math.max(2, columns);
  const desktopRows = Math.max(1, Math.min(rows, 8));

  return (
    <div
      role="status"
      aria-label="Loading data"
      aria-busy="true"
      className={cn("w-full p-4 sm:p-6", className)}
    >
      <span className="sr-only">Loading data…</span>

      <div className="hidden overflow-hidden rounded-2xl border border-slate-100 lg:block">
        <div className="flex items-center gap-5 border-b border-slate-100 bg-slate-50/70 px-4 py-3.5">
          {Array.from({ length: safeColumns }, (_, index) => (
            <Skeleton
              key={index}
              className={cn(
                "h-3",
                index === 0 ? "w-20 shrink-0" : "min-w-10 flex-1",
              )}
            />
          ))}
        </div>
        {Array.from({ length: desktopRows }, (_, rowIndex) => (
          <div
            key={rowIndex}
            className="flex items-center gap-5 border-b border-slate-50 px-4 py-4 last:border-b-0"
          >
            {Array.from({ length: safeColumns }, (_, colIndex) => (
              <div
                key={colIndex}
                className={cn(
                  "flex min-w-0 items-center gap-3",
                  colIndex === 0 ? "w-44 shrink-0" : "flex-1",
                )}
              >
                {colIndex === 0 ? (
                  <Skeleton className="size-10 shrink-0 rounded-xl" />
                ) : null}
                <Skeleton
                  className={cn(
                    "h-3.5",
                    colIndex === 0 ? "w-full max-w-28" : "w-full max-w-24",
                  )}
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="space-y-3 lg:hidden">
        {Array.from({ length: Math.min(rows, 3) }, (_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-slate-200/80 bg-white p-4"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="size-12 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4 rounded-lg" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <div className="space-y-2">
                <Skeleton className="h-2.5 w-14" />
                <Skeleton className="h-3.5 w-20" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-2.5 w-14" />
                <Skeleton className="h-3.5 w-20" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { cn } from "@/lib/format";

type ListingCardSkeletonProps = {
  className?: string;
};

export default function ListingCardSkeleton({
  className,
}: ListingCardSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-36px_rgba(11,23,69,0.35)]",
        className,
      )}
    >
      <div className="aspect-[4/3] w-full shrink-0 animate-pulse bg-slate-100" />

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="h-5 w-4/5 animate-pulse rounded-md bg-slate-200/80" />
        <div className="mt-2 h-6 w-28 animate-pulse rounded-md bg-slate-200/80" />

        <div className="mt-2 min-h-10 space-y-2">
          <div className="h-3.5 w-full animate-pulse rounded-full bg-slate-100" />
          <div className="h-3.5 w-2/3 animate-pulse rounded-full bg-slate-100" />
        </div>

        <div className="mt-3 flex min-h-5 items-center gap-1.5">
          <span className="size-3.5 shrink-0 animate-pulse rounded-full bg-slate-100" />
          <span className="h-3.5 w-1/2 animate-pulse rounded-full bg-slate-100" />
        </div>

        <div className="mt-auto pt-4">
          <div className="h-11 w-full animate-pulse rounded-full bg-slate-200/70" />
        </div>
      </div>
    </div>
  );
}

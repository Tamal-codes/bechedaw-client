import { panelClass } from "@/components/dashboard/styles";
import PaymentResultLayout from "@/components/payment/PaymentResultLayout";
import { cn } from "@/lib/format";

type PaymentResultSkeletonProps = {
  className?: string;
};

/**
 * Route-level loading placeholder for the payment result pages. Renders the
 * same centered card silhouette as the success / failed / cancelled states.
 */
export default function PaymentResultSkeleton({
  className,
}: PaymentResultSkeletonProps) {
  return (
    <PaymentResultLayout>
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label="Loading payment status"
        className={cn(
          panelClass,
          "mx-auto max-w-2xl overflow-hidden p-6 sm:p-10",
          className,
        )}
      >
        <span className="sr-only">Loading payment status…</span>
        <div className="flex flex-col items-center">
          <div className="size-16 animate-pulse rounded-2xl bg-slate-100" />
          <div className="mt-5 h-4 w-28 animate-pulse rounded-full bg-brand-100" />
          <div className="mt-4 h-7 w-3/4 max-w-sm animate-pulse rounded-xl bg-slate-200/80" />
          <div className="mt-3 h-4 w-full max-w-md animate-pulse rounded-full bg-slate-100" />
          <div className="mt-1.5 h-4 w-2/3 max-w-xs animate-pulse rounded-full bg-slate-100" />
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 sm:p-5">
          <div className="flex items-center gap-4">
            <div className="size-20 shrink-0 animate-pulse rounded-2xl bg-slate-200/70" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="h-4 w-3/4 animate-pulse rounded-md bg-slate-200/80" />
              <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-slate-100" />
              <div className="h-5 w-24 animate-pulse rounded-md bg-slate-200/70" />
            </div>
          </div>
          <div className="mt-5 grid gap-3 border-t border-slate-200/70 pt-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="space-y-2">
                <div className="h-2.5 w-16 animate-pulse rounded-full bg-slate-200/70" />
                <div className="h-4 w-28 animate-pulse rounded-full bg-slate-200/80" />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <div className="h-11 flex-1 animate-pulse rounded-full bg-brand-100" />
          <div className="h-11 flex-1 animate-pulse rounded-full bg-slate-100" />
        </div>
      </div>
    </PaymentResultLayout>
  );
}

import type { ReactNode } from "react";
import { panelClass } from "@/components/dashboard/styles";
import { cn } from "@/lib/format";

type ChartCardProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  loading?: boolean;
  empty?: boolean;
  emptyMessage?: string;
  children: ReactNode;
  className?: string;
};

const SKELETON_BARS = ["46%", "68%", "54%", "82%", "62%", "92%"];

export default function ChartCard({
  title,
  description,
  action,
  loading = false,
  empty = false,
  emptyMessage = "No chart data yet.",
  children,
  className,
}: ChartCardProps) {
  return (
    <section className={cn(panelClass, "p-5 sm:p-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-[-0.02em] text-ink">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>

      <div className="mt-5 h-[260px] w-full min-w-0">
        {loading ? (
          <div
            role="status"
            aria-label={`Loading ${title}`}
            className="relative flex h-full w-full items-end gap-3 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/60 px-5 pb-5 pt-7 sm:gap-4 sm:px-7"
          >
            <span className="sr-only">Loading chart…</span>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-7 bottom-5 flex flex-col justify-between px-3"
            >
              {Array.from({ length: 4 }, (_, index) => (
                <span key={index} className="h-px w-full bg-slate-200/60" />
              ))}
            </div>
            {SKELETON_BARS.map((height, index) => (
              <span
                key={index}
                aria-hidden="true"
                className="relative z-10 flex-1 animate-pulse rounded-t-xl bg-brand-100/80"
                style={{ height, animationDelay: `${index * 90}ms` }}
              />
            ))}
          </div>
        ) : empty ? (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
            <div className="flex h-12 items-end gap-1.5" aria-hidden="true">
              {[18, 30, 22, 42, 28].map((height, index) => (
                <span
                  key={index}
                  className="w-3 rounded-t-md bg-brand-200"
                  style={{ height }}
                />
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-500">{emptyMessage}</p>
          </div>
        ) : (
          <div className="h-full w-full">{children}</div>
        )}
      </div>
    </section>
  );
}

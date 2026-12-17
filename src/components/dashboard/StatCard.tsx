import {
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import { panelClass } from "@/components/dashboard/styles";
import { cn } from "@/lib/format";

export type StatCardTrend = {
  value: string;
  direction?: "up" | "down" | "neutral";
  label?: string;
};

type StatCardProps = {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: string;
  trend?: StatCardTrend;
  loading?: boolean;
  tone?: "brand" | "emerald" | "amber" | "violet" | "rose";
  className?: string;
};

const ICON_TONES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  brand: "bg-brand-50 text-brand-600 ring-brand-100",
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
  violet: "bg-violet-50 text-violet-600 ring-violet-100",
  rose: "bg-rose-50 text-rose-600 ring-rose-100",
};

const TREND_TONES: Record<
  NonNullable<StatCardTrend["direction"]>,
  string
> = {
  up: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  down: "bg-rose-50 text-rose-700 ring-rose-100",
  neutral: "bg-slate-100 text-slate-600 ring-slate-200/80",
};

export default function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  trend,
  loading = false,
  tone = "brand",
  className,
}: StatCardProps) {
  if (loading) {
    return (
      <div
        aria-busy="true"
        className={cn(panelClass, "p-5 sm:p-6", className)}
      >
        <span className="sr-only">Loading {label}…</span>
        <div className="flex items-start justify-between gap-3">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="size-11 shrink-0 rounded-2xl" />
        </div>
        <Skeleton className="mt-5 h-8 w-32 rounded-xl" />
        <Skeleton className="mt-3 h-3 w-28" />
      </div>
    );
  }

  const direction = trend?.direction ?? "up";
  const TrendIcon =
    direction === "up"
      ? ArrowUpRight
      : direction === "down"
        ? ArrowDownRight
        : Minus;

  return (
    <div
      className={cn(
        panelClass,
        "relative overflow-hidden p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-36px_rgba(11,23,69,0.45)] sm:p-6",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.13em] text-slate-500">
          {label}
        </p>
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-2xl ring-1 ring-inset",
            ICON_TONES[tone],
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>

      <p className="mt-4 text-2xl font-semibold tracking-[-0.04em] text-ink sm:text-[1.75rem]">
        {value}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
        {trend ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
              TREND_TONES[direction],
            )}
          >
            <TrendIcon className="size-3" aria-hidden="true" />
            {trend.value}
          </span>
        ) : null}
        {trend?.label || hint ? (
          <span className="text-xs text-slate-500">
            {trend?.label ?? hint}
          </span>
        ) : null}
      </div>
    </div>
  );
}

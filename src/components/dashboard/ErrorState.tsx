"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { panelClass, secondaryButtonClass } from "@/components/dashboard/styles";
import { cn } from "@/lib/format";

type ErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
};

export default function ErrorState({
  title = "We couldn't load this page",
  message,
  onRetry,
  retryLabel = "Try again",
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        panelClass,
        "flex flex-col items-center justify-center px-6 py-12 text-center",
        className,
      )}
    >
      <span className="grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-semibold tracking-[-0.02em] text-ink">
        {title}
      </h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
        {message}
      </p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className={cn(secondaryButtonClass, "mt-5")}>
          <RefreshCw className="size-4" aria-hidden="true" />
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}

"use client";

import {
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { useEffect, useState } from "react";
import ErrorState from "@/components/dashboard/ErrorState";
import PageHeader from "@/components/dashboard/PageHeader";
import PaymentsLedger from "@/components/dashboard/PaymentsLedger";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import {
  panelClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { cn, formatBDT } from "@/lib/format";
import { getAdminStats } from "@/lib/services/admin";

type RevenueResult = {
  key: string;
  totalRevenue: number;
};

export default function AdminTransactionsView() {
  const [reloadKey, setReloadKey] = useState(0);
  const [revenueResult, setRevenueResult] = useState<RevenueResult | null>(
    null,
  );
  const [revenueError, setRevenueError] = useState<{
    key: string;
    message: string;
  } | null>(null);

  const requestKey = `admin-revenue-${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getAdminStats()
      .then((response) => {
        if (cancelled) return;
        setRevenueResult({
          key: requestKey,
          totalRevenue: response.data.totalRevenue,
        });
        setRevenueError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setRevenueError({
          key: requestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load the revenue summary right now.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const revenueLoading =
    revenueResult?.key !== requestKey && revenueError?.key !== requestKey;
  const revenueCurrent =
    revenueResult?.key === requestKey ? revenueResult.totalRevenue : null;
  const revenueErrorMessage =
    revenueError?.key === requestKey ? revenueError.message : null;

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Payments ledger"
        title="Transactions"
        description="Follow every payment across the marketplace — paid charges, pending transfers and refunds in one ledger."
        action={
          <button
            type="button"
            onClick={refresh}
            className={secondaryButtonClass}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Refresh
          </button>
        }
      />

      {revenueErrorMessage ? (
        <ErrorState
          title="We couldn't load the revenue summary"
          message={revenueErrorMessage}
          onRetry={() => {
            setRevenueError(null);
            refresh();
          }}
        />
      ) : (
        <section
          aria-busy={revenueLoading}
          className={cn(panelClass, "p-5 sm:p-6")}
        >
          {revenueLoading ? (
            <span className="sr-only">Loading revenue summary…</span>
          ) : null}
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <div className="min-w-0 lg:max-w-sm">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700">
                <CircleDollarSign className="size-4" aria-hidden="true" />
                Revenue summary
              </p>
              {revenueLoading ? (
                <>
                  <Skeleton className="mt-3 h-9 w-44 rounded-xl" />
                  <Skeleton className="mt-3 h-3 w-56" />
                </>
              ) : (
                <>
                  <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-ink">
                    {formatBDT(revenueCurrent ?? 0)}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    Total revenue collected across the marketplace, reported by
                    the platform stats endpoint.
                  </p>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-[11px] text-slate-400 lg:border-t-0 lg:pt-0">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="size-3.5 text-emerald-500"
                  aria-hidden="true"
                />
                Paid payments count toward revenue.
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock3
                  className="size-3.5 text-amber-500"
                  aria-hidden="true"
                />
                Pending transfers are still clearing.
              </span>
              <span className="inline-flex items-center gap-1.5">
                <RotateCcw
                  className="size-3.5 text-slate-400"
                  aria-hidden="true"
                />
                Refunded amounts are excluded from revenue.
              </span>
            </div>
          </div>
        </section>
      )}

      <PaymentsLedger
        scope="admin"
        showStatusFilter
        reloadSignal={reloadKey}
        title="All transactions"
        description="Filter payments by status. Transaction IDs can be copied for support and reconciliation."
        emptyTitle="No transactions yet"
        emptyDescription="Payments will appear in this ledger as soon as buyers start placing orders."
      />
    </div>
  );
}

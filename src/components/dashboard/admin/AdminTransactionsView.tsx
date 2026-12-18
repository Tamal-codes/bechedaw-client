"use client";

import {
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import DemoDataNotice from "@/components/dashboard/DemoDataNotice";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import PageHeader from "@/components/dashboard/PageHeader";
import SearchFilterBar, {
  type SearchFilterSelect,
} from "@/components/dashboard/SearchFilterBar";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import {
  panelClass,
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import { cn, formatBDT, formatDate, shortOrderId } from "@/lib/format";
import { getAdminTransactions } from "@/lib/services/admin";
import type {
  AdminTransaction,
  AdminTransactionStatus,
} from "@/lib/types/admin";

const SEARCH_DEBOUNCE_MS = 350;

type StatusFilter = AdminTransactionStatus | "all";

const STATUS_OPTIONS: Array<{ label: string; value: StatusFilter }> = [
  { label: "All statuses", value: "all" },
  { label: "Completed", value: "completed" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
  { label: "Refunded", value: "refunded" },
];

type TransactionsResult = {
  key: string;
  data: AdminTransaction[];
  isMock: boolean;
};

function SummaryMetric({
  label,
  value,
  detail,
  loading,
}: {
  label: string;
  value: string;
  detail: string;
  loading: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
        {label}
      </p>
      {loading ? (
        <>
          <Skeleton className="mt-2 h-5 w-24 rounded-lg" />
          <Skeleton className="mt-2 h-2.5 w-16" />
        </>
      ) : (
        <>
          <p className="mt-1.5 whitespace-nowrap text-sm font-semibold text-ink">
            {value}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">{detail}</p>
        </>
      )}
    </div>
  );
}

export default function AdminTransactionsView() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [reloadKey, setReloadKey] = useState(0);

  const [result, setResult] = useState<TransactionsResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const requestKey = `admin-transactions-${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getAdminTransactions()
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          data: response.data,
          isMock: response.isMock,
        });
        setError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError({
          key: requestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load transactions right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  const transactions = current?.data ?? [];
  const needle = search.toLowerCase();

  const filtered = transactions.filter((transaction) => {
    if (status !== "all" && transaction.status !== status) return false;
    if (!needle) return true;
    const haystack = [
      transaction.id,
      transaction.orderId,
      transaction.orderNumber ?? "",
      transaction.buyer.name,
      transaction.buyer.email ?? "",
      transaction.seller.name,
      transaction.seller.businessName ?? "",
      transaction.method,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });

  const completed = transactions.filter((item) => item.status === "completed");
  const pending = transactions.filter((item) => item.status === "pending");
  const refunded = transactions.filter((item) => item.status === "refunded");
  const failed = transactions.filter((item) => item.status === "failed");

  const collectedTotal = completed.reduce((sum, item) => sum + item.amount, 0);
  const pendingTotal = pending.reduce((sum, item) => sum + item.amount, 0);
  const refundedTotal = refunded.reduce((sum, item) => sum + item.amount, 0);

  const hasActiveFilters = Boolean(search) || status !== "all";

  const statusFilter: SearchFilterSelect = {
    id: "admin-transaction-status",
    label: "Filter transactions by status",
    value: status,
    onChange: (value) => setStatus(value as StatusFilter),
    options: STATUS_OPTIONS,
    className: "lg:w-44",
  };

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("all");
  }

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  function retry() {
    setError(null);
    refresh();
  }

  const columns: DataTableColumn<AdminTransaction>[] = [
    {
      key: "transaction",
      header: "Transaction",
      mobile: "primary",
      cell: (transaction) => (
        <div className="min-w-0">
          <p className="break-all font-mono text-xs font-semibold text-ink">
            {transaction.id}
          </p>
          <p className="mt-1 text-[11px] text-slate-400 lg:hidden">
            {formatDate(transaction.createdAt)}
          </p>
        </div>
      ),
    },
    {
      key: "order",
      header: "Order ID",
      mobileLabel: "Order ID",
      cell: (transaction) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">
            {transaction.orderId
              ? shortOrderId(transaction.orderId, transaction.orderNumber)
              : "—"}
          </p>
          {transaction.orderNumber && transaction.orderId ? (
            <p className="mt-0.5 break-all font-mono text-[10px] text-slate-400">
              {transaction.orderId}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "buyer",
      header: "Buyer",
      mobileLabel: "Buyer",
      cell: (transaction) => (
        <div className="min-w-0">
          <p className="line-clamp-1 text-xs font-semibold text-ink">
            {transaction.buyer.name}
          </p>
          {transaction.buyer.email ? (
            <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
              {transaction.buyer.email}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "seller",
      header: "Seller",
      mobileLabel: "Seller",
      cell: (transaction) => (
        <div className="min-w-0">
          <p className="line-clamp-1 text-xs font-semibold text-ink">
            {transaction.seller.businessName ?? transaction.seller.name}
          </p>
          {transaction.seller.businessName ? (
            <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
              {transaction.seller.name}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      mobileLabel: "Amount",
      cell: (transaction) => (
        <span className="whitespace-nowrap font-semibold text-ink">
          {formatBDT(transaction.amount)}
        </span>
      ),
    },
    {
      key: "method",
      header: "Method",
      mobileLabel: "Method",
      cell: (transaction) => (
        <span className="text-xs font-medium text-slate-600">
          {transaction.method}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      mobileLabel: "Status",
      cell: (transaction) => (
        <StatusBadge status={transaction.status} kind="transaction" />
      ),
    },
    {
      key: "date",
      header: "Date",
      mobile: "hidden",
      cell: (transaction) => (
        <span className="whitespace-nowrap text-xs text-slate-500">
          {formatDate(transaction.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Payments ledger"
        title="Transactions"
        description="Follow every payment across the marketplace — completed charges, pending transfers and refunds in one ledger."
        action={
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className={secondaryButtonClass}
          >
            <RefreshCw
              className={cn("size-4", loading && "animate-spin")}
              aria-hidden="true"
            />
            Refresh
          </button>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load transactions"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <DemoDataNotice
            show={Boolean(current?.isMock)}
            message="Preview data — the admin transactions API isn't connected yet, so this ledger uses sample payments from src/lib/mock. Search and status filters work on the sample set."
          />

          <section
            aria-busy={loading}
            className={cn(panelClass, "p-5 sm:p-6")}
          >
            {loading ? (
              <span className="sr-only">Loading revenue summary…</span>
            ) : null}
            <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between xl:gap-8">
              <div className="min-w-0 xl:max-w-xs">
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700">
                  <CircleDollarSign className="size-4" aria-hidden="true" />
                  Revenue summary
                </p>
                {loading ? (
                  <>
                    <Skeleton className="mt-3 h-9 w-44 rounded-xl" />
                    <Skeleton className="mt-3 h-3 w-52" />
                  </>
                ) : (
                  <>
                    <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-ink">
                      {formatBDT(collectedTotal)}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                      Collected from {completed.length} completed
                      {completed.length === 1 ? " transaction" : " transactions"}
                      . {transactions.length} total in the ledger.
                    </p>
                  </>
                )}
              </div>

              <div className="grid min-w-0 flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
                <SummaryMetric
                  label="Completed"
                  value={formatBDT(collectedTotal)}
                  detail={`${completed.length} ${
                    completed.length === 1 ? "payment" : "payments"
                  }`}
                  loading={loading}
                />
                <SummaryMetric
                  label="Pending"
                  value={formatBDT(pendingTotal)}
                  detail={`${pending.length} awaiting`}
                  loading={loading}
                />
                <SummaryMetric
                  label="Refunded"
                  value={formatBDT(refundedTotal)}
                  detail={`${refunded.length} returned`}
                  loading={loading}
                />
                <SummaryMetric
                  label="Failed"
                  value={String(failed.length)}
                  detail={
                    failed.length === 1
                      ? "1 payment failed"
                      : `${failed.length} payments failed`
                  }
                  loading={loading}
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-4 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="size-3.5 text-emerald-500"
                  aria-hidden="true"
                />
                Completed payments count toward collected revenue.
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
                Refunded amounts are excluded from collected revenue.
              </span>
            </div>
          </section>

          <SearchFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchLabel="Search transactions"
            searchPlaceholder="Search by transaction ID, order ID, buyer, seller or method…"
            filters={[statusFilter]}
            actions={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={cn(subtleButtonClass, "h-11 px-4")}
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Clear filters
                </button>
              ) : undefined
            }
          />

          <DataTable<AdminTransaction>
            columns={columns}
            rows={filtered}
            getRowKey={(transaction) => transaction.id}
            loading={loading}
            skeletonRows={6}
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  icon={ReceiptText}
                  title="No transactions match your filters"
                  description={
                    search
                      ? `We couldn't find any transactions matching “${search}”. Try a different ID, name or reset the filters.`
                      : "There are no transactions with this status right now."
                  }
                  action={
                    <button
                      type="button"
                      onClick={clearFilters}
                      className={secondaryButtonClass}
                    >
                      <X className="size-4" aria-hidden="true" />
                      Clear filters
                    </button>
                  }
                />
              ) : (
                <EmptyState
                  icon={ReceiptText}
                  title="No transactions yet"
                  description="Payments will appear in this ledger as soon as buyers start placing orders."
                />
              )
            }
          />
        </>
      )}
    </div>
  );
}

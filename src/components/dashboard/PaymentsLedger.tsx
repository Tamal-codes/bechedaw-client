"use client";

import {
  Check,
  Copy,
  ReceiptText,
  RefreshCw,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import Pagination from "@/components/dashboard/Pagination";
import SearchFilterBar, {
  type SearchFilterSelect,
} from "@/components/dashboard/SearchFilterBar";
import StatusBadge from "@/components/dashboard/StatusBadge";
import {
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import { cn, formatBDT, formatDate, shortOrderId } from "@/lib/format";
import {
  getAdminTransactions,
  getMyPayments,
  getSellerPayments,
} from "@/lib/services/admin";
import type {
  AdminTransaction,
  AdminTransactionStatus,
  AdminTransactionsQuery,
  PaginatedAdminTransactions,
} from "@/lib/types/admin";

const PAGE_SIZE = 10;

type StatusFilter = AdminTransactionStatus | "all";

const STATUS_OPTIONS: Array<{ label: string; value: StatusFilter }> = [
  { label: "All statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Paid", value: "paid" },
  { label: "Failed", value: "failed" },
  { label: "Refunded", value: "refunded" },
];

type PaymentsResult = {
  key: string;
  data: PaginatedAdminTransactions;
};

type PaymentsScope = "admin" | "my" | "sales";

const PAYMENT_FETCHERS: Record<
  PaymentsScope,
  (
    query?: AdminTransactionsQuery,
  ) => Promise<{ data: PaginatedAdminTransactions }>
> = {
  admin: getAdminTransactions,
  my: getMyPayments,
  sales: getSellerPayments,
};

type PaymentsLedgerProps = {
  scope: PaymentsScope;
  showStatusFilter?: boolean;
  title?: string;
  description?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  reloadSignal?: number;
};

export default function PaymentsLedger({
  scope,
  showStatusFilter = false,
  title = "Payments",
  description,
  emptyTitle = "No payments yet",
  emptyDescription = "Payments will appear here as soon as orders are paid.",
  reloadSignal = 0,
}: PaymentsLedgerProps) {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [result, setResult] = useState<PaymentsResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  const requestKey = `${page}|${status}|${reloadKey}|${reloadSignal}`;

  useEffect(() => {
    let cancelled = false;

    PAYMENT_FETCHERS[scope]({
      page,
      limit: PAGE_SIZE,
      ...(showStatusFilter ? { status } : {}),
    })
      .then((response) => {
        if (cancelled) return;
        setResult({ key: requestKey, data: response.data });
        setError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError({
          key: requestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load payments right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [page, reloadKey, reloadSignal, requestKey, scope, showStatusFilter, status]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  const transactions = current?.data.data ?? [];
  const pagination = current?.data.pagination ?? null;
  const totalPages =
    pagination?.totalPages ??
    Math.max(1, Math.ceil((pagination?.total ?? 0) / PAGE_SIZE));
  const hasActiveFilters = showStatusFilter && status !== "all";

  const statusFilter: SearchFilterSelect = {
    id: "payments-status-filter",
    label: "Filter payments by status",
    value: status,
    onChange: (value) => {
      setStatus(value as StatusFilter);
      setPage(1);
    },
    options: STATUS_OPTIONS,
    className: "lg:w-44",
  };

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  function retry() {
    setError(null);
    refresh();
  }

  async function copyTransactionId(transactionId: string) {
    try {
      await navigator.clipboard.writeText(transactionId);
      setCopiedId(transactionId);
      toast.success("Transaction ID copied to clipboard.");
      window.setTimeout(() => {
        setCopiedId((currentId) =>
          currentId === transactionId ? null : currentId,
        );
      }, 1800);
    } catch {
      toast.error("We couldn't copy that transaction ID. Please copy it manually.");
    }
  }

  const columns: DataTableColumn<AdminTransaction>[] = [
    {
      key: "transaction",
      header: "Transaction ID",
      mobile: "primary",
      className: "min-w-[220px]",
      cell: (transaction) => (
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="break-all font-mono text-xs font-semibold text-ink">
              {transaction.id}
            </p>
            <button
              type="button"
              onClick={() => copyTransactionId(transaction.id)}
              aria-label={`Copy transaction ID ${transaction.id}`}
              title="Copy transaction ID"
              className="grid size-7 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              {copiedId === transaction.id ? (
                <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
          {transaction.listingTitle ? (
            <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
              {transaction.listingTitle}
            </p>
          ) : null}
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
        <span className="whitespace-nowrap font-semibold text-ink">
          {transaction.orderId
            ? shortOrderId(transaction.orderId, transaction.orderNumber)
            : "—"}
        </span>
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className={cn(secondaryButtonClass, "w-full sm:w-auto")}
        >
          <RefreshCw
            className={cn("size-4", loading && "animate-spin")}
            aria-hidden="true"
          />
          Refresh
        </button>
      </div>

      {errorMessage ? (
        <ErrorState
          title="We couldn't load payments"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          {showStatusFilter ? (
            <SearchFilterBar
              searchValue=""
              onSearchChange={() => {}}
              searchPlaceholder="Search isn't available for payments"
              searchLabel="Payments filter"
              filters={[statusFilter]}
              actions={
                hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStatus("all");
                      setPage(1);
                    }}
                    className={cn(subtleButtonClass, "h-11 px-4")}
                  >
                    <X className="size-3.5" aria-hidden="true" />
                    Clear filters
                  </button>
                ) : undefined
              }
              className="[&>label:first-child]:hidden"
            />
          ) : null}

          <DataTable<AdminTransaction>
            columns={columns}
            rows={transactions}
            getRowKey={(transaction) => transaction.id}
            loading={loading}
            skeletonRows={PAGE_SIZE}
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  icon={ReceiptText}
                  title="No payments match this status"
                  description="There are no payments with the selected status right now. Try another filter."
                  action={
                    <button
                      type="button"
                      onClick={() => {
                        setStatus("all");
                        setPage(1);
                      }}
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
                  title={emptyTitle}
                  description={emptyDescription}
                />
              )
            }
            footer={
              !loading && current && transactions.length > 0 && pagination ? (
                <Pagination
                  page={pagination.page}
                  totalPages={totalPages}
                  totalItems={pagination.total}
                  pageSize={pagination.limit || PAGE_SIZE}
                  onPageChange={(nextPage) => {
                    setPage(nextPage);
                    if (typeof window !== "undefined") {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                />
              ) : undefined
            }
          />
        </>
      )}
    </div>
  );
}

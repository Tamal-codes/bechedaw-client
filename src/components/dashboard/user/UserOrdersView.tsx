"use client";

import {
  ArrowRight,
  CreditCard,
  Package,
  PackageSearch,
  RefreshCw,
  ShoppingBag,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import ListingThumb from "@/components/dashboard/ListingThumb";
import PageHeader from "@/components/dashboard/PageHeader";
import Pagination from "@/components/dashboard/Pagination";
import PaymentsLedger from "@/components/dashboard/PaymentsLedger";
import SearchFilterBar, {
  type SearchFilterSelect,
} from "@/components/dashboard/SearchFilterBar";
import StatusBadge from "@/components/dashboard/StatusBadge";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import { cn, formatBDT, formatDate, shortOrderId } from "@/lib/format";
import { getMyOrders } from "@/lib/services/user";
import type {
  Order,
  OrderStatus,
  PaginatedOrders,
  PaymentStatus,
} from "@/lib/types/user";

const PAGE_SIZE = 6;
const SEARCH_DEBOUNCE_MS = 350;

type StatusFilter = OrderStatus | "all";
type PaymentFilter = PaymentStatus | "all";

const STATUS_OPTIONS: Array<{ label: string; value: StatusFilter }> = [
  { label: "All statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Refunded", value: "refunded" },
];

const PAYMENT_STATUS_OPTIONS: Array<{ label: string; value: PaymentFilter }> = [
  { label: "All payments", value: "all" },
  { label: "Unpaid", value: "unpaid" },
  { label: "Pending", value: "pending" },
  { label: "Paid", value: "paid" },
  { label: "Failed", value: "failed" },
  { label: "Refunded", value: "refunded" },
];

const ORDER_COLUMNS: DataTableColumn<Order>[] = [
  {
    key: "order",
    header: "Order ID",
    mobile: "hidden",
    cell: (order) => (
      <div>
        <p className="font-semibold text-ink">
          {shortOrderId(order.id, order.orderNumber)}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          {formatDate(order.createdAt)}
        </p>
      </div>
    ),
  },
  {
    key: "listing",
    header: "Listing",
    mobile: "primary",
    cell: (order) => (
      <div className="flex items-center gap-3">
        <ListingThumb
          image={order.listing.image}
          title={order.listing.title}
          className="size-12 rounded-xl"
        />
        <div className="min-w-0">
          <p className="line-clamp-1 text-sm font-semibold text-ink">
            {order.listing.title}
          </p>
          <p className="mt-0.5 text-xs text-slate-400 lg:hidden">
            {shortOrderId(order.id, order.orderNumber)} ·{" "}
            {formatDate(order.createdAt)}
          </p>
          <p className="mt-0.5 hidden text-xs text-slate-400 lg:block">
            {order.listing.category ?? "Marketplace find"}
            {order.seller?.businessName
              ? ` · Sold by ${order.seller.businessName}`
              : ""}
          </p>
        </div>
      </div>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    mobileLabel: "Amount",
    cell: (order) => (
      <span className="whitespace-nowrap font-semibold text-ink">
        {formatBDT(order.amount)}
      </span>
    ),
  },
  {
    key: "payment",
    header: "Payment",
    mobileLabel: "Payment",
    cell: (order) => (
      <StatusBadge status={order.paymentStatus} kind="payment" />
    ),
  },
  {
    key: "status",
    header: "Order status",
    mobileLabel: "Order status",
    cell: (order) => (
      <StatusBadge status={order.orderStatus} kind="order" />
    ),
  },
  {
    key: "date",
    header: "Date",
    mobile: "hidden",
    cell: (order) => (
      <span className="whitespace-nowrap text-xs text-slate-500">
        {formatDate(order.createdAt)}
      </span>
    ),
  },
  {
    key: "action",
    header: <span className="sr-only">Action</span>,
    mobile: "full",
    className: "text-right",
    headerClassName: "text-right",
    cell: (order) => (
      <Link
        href={`/dashboard/user/orders/${order.id}`}
        className={cn(subtleButtonClass, "w-full lg:w-auto")}
      >
        View
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    ),
  },
];

type OrdersResult = {
  key: string;
  data: PaginatedOrders;
};

export default function UserOrdersView() {
  const [tab, setTab] = useState<"orders" | "payments">("orders");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [paymentStatus, setPaymentStatus] = useState<PaymentFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [result, setResult] = useState<OrdersResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  // Debounce typing so we don't fire a request on every keystroke.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextSearch = searchInput.trim();
      setSearch(nextSearch);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const requestKey = `${page}|${status}|${paymentStatus}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getMyOrders({
      page,
      limit: PAGE_SIZE,
      status,
      paymentStatus,
    })
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          data: response.data,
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
              : "We couldn't load your orders right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, page, status, paymentStatus]);

  const loading =
    result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  const loadedOrders = current?.data.data ?? [];
  const searchNeedle = search.trim().toLowerCase();
  const orders = searchNeedle
    ? loadedOrders.filter((order) =>
        [
          order.id,
          order.orderNumber ?? "",
          order.listing.title,
          order.listing.category ?? "",
          order.seller?.businessName ?? "",
          order.seller?.name ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(searchNeedle),
      )
    : loadedOrders;
  const pagination = current?.data.pagination ?? null;
  const totalPages =
    pagination?.totalPages ??
    Math.max(1, Math.ceil((pagination?.total ?? 0) / PAGE_SIZE));
  const hasActiveFilters =
    Boolean(search) || status !== "all" || paymentStatus !== "all";

  const statusFilter: SearchFilterSelect = {
    id: "order-status-filter",
    label: "Filter orders by status",
    value: status,
    onChange: (value) => {
      setStatus(value as StatusFilter);
      setPage(1);
    },
    options: STATUS_OPTIONS,
  };

  const paymentStatusFilter: SearchFilterSelect = {
    id: "order-payment-status-filter",
    label: "Filter orders by payment status",
    value: paymentStatus,
    onChange: (value) => {
      setPaymentStatus(value as PaymentFilter);
      setPage(1);
    },
    options: PAYMENT_STATUS_OPTIONS,
  };

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("all");
    setPaymentStatus("all");
    setPage(1);
  }

  function retry() {
    setError(null);
    setReloadKey((value) => value + 1);
  }

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Orders & tracking"
        title="My Orders"
        description="Every order you've placed on Bechedaw.com. Track delivery, mark items as received and leave reviews for delivered orders."
        action={
          <>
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
            <Link href="/listings" className={primaryButtonClass}>
              <ShoppingBag className="size-4" aria-hidden="true" />
              Browse listings
            </Link>
          </>
        }
      />

      <div
        role="tablist"
        aria-label="Orders and payments"
        className={cn(
          panelClass,
          "inline-flex w-full gap-1 p-1.5 sm:w-auto",
        )}
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "orders"}
          onClick={() => setTab("orders")}
          className={cn(
            "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 sm:flex-none",
            tab === "orders"
              ? "bg-brand-600 text-white shadow-md shadow-brand-600/20"
              : "text-slate-600 hover:bg-slate-50 hover:text-ink",
          )}
        >
          <Package className="size-3.5" aria-hidden="true" />
          Orders
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "payments"}
          onClick={() => setTab("payments")}
          className={cn(
            "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 sm:flex-none",
            tab === "payments"
              ? "bg-brand-600 text-white shadow-md shadow-brand-600/20"
              : "text-slate-600 hover:bg-slate-50 hover:text-ink",
          )}
        >
          <CreditCard className="size-3.5" aria-hidden="true" />
          Payments
        </button>
      </div>

      {tab === "payments" ? (
        <PaymentsLedger
          scope="my"
          reloadSignal={reloadKey}
          title="Payment history"
          description="Every payment you've made on Bechedaw.com, including pending, paid, failed and refunded charges."
          emptyTitle="No payments yet"
          emptyDescription="When you pay for an order, the transaction will appear here."
        />
      ) : errorMessage ? (
        <ErrorState
          title="We couldn't load your orders"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <SearchFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchLabel="Search orders"
            searchPlaceholder="Search by order ID, listing, category or seller…"
            filters={[statusFilter, paymentStatusFilter]}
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

          <DataTable<Order>
            columns={ORDER_COLUMNS}
            rows={orders}
            getRowKey={(order) => order.id}
            loading={loading}
            skeletonRows={PAGE_SIZE}
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  icon={PackageSearch}
                  title="No orders match your filters"
                  description={
                    search
                      ? `We couldn't find any orders matching “${search}”${
                          status !== "all"
                            ? ` with the “${status.replace("_", " ")}” status`
                            : ""
                        }. Try a different search or clear the filters.`
                      : `You don't have any ${status} orders right now. Try another status filter.`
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
                  icon={Package}
                  title="You haven't placed any orders yet"
                  description="When you buy something on Bechedaw.com, it will appear here so you can follow delivery and leave a review."
                  action={
                    <Link href="/listings" className={primaryButtonClass}>
                      <ShoppingBag className="size-4" aria-hidden="true" />
                      Browse listings
                    </Link>
                  }
                />
              )
            }
            footer={
              !loading &&
              current &&
              loadedOrders.length > 0 &&
              pagination ? (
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

          {!loading && current && loadedOrders.length > 0 ? (
            <p className={cn(panelClass, "px-4 py-3 text-[11px] leading-relaxed text-slate-400 sm:px-5")}>
              Tip: open an order to see its delivery timeline. You can mark a
              shipped order as delivered once it arrives, then leave a review.
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}

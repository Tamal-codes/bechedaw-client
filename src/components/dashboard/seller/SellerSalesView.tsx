"use client";

import {
  CreditCard,
  Package,
  PackageCheck,
  PackageSearch,
  RefreshCw,
  Truck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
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
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import { cn, formatBDT, formatDate, shortOrderId } from "@/lib/format";
import {
  getSellerSales,
  markOrderDelivered,
  markOrderShipped,
} from "@/lib/services/user";
import type {
  Order,
  OrderStatus,
  PaginatedOrders,
} from "@/lib/types/user";

const PAGE_SIZE = 8;
const SEARCH_DEBOUNCE_MS = 350;

type StatusFilter = OrderStatus | "all";

const STATUS_OPTIONS: Array<{ label: string; value: StatusFilter }> = [
  { label: "All statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Refunded", value: "refunded" },
];

type ActionTarget = {
  type: "ship" | "deliver";
  order: Order;
};

type SalesResult = {
  key: string;
  data: PaginatedOrders;
};

function canShipOrder(order: Order): boolean {
  return order.orderStatus === "confirmed" && order.paymentStatus === "paid";
}

function canDeliverOrder(order: Order): boolean {
  return order.orderStatus === "shipped";
}

const SALES_COLUMNS: DataTableColumn<Order>[] = [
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
          {order.listing.location ? (
            <p className="mt-0.5 hidden text-xs text-slate-400 lg:block">
              {order.listing.location}
            </p>
          ) : null}
        </div>
      </div>
    ),
  },
  {
    key: "buyer",
    header: "Buyer",
    mobileLabel: "Buyer",
    cell: (order) => (
      <div className="min-w-0">
        <p className="line-clamp-1 text-sm font-medium text-ink">
          {order.buyer?.name || "—"}
        </p>
        {order.buyer?.email ? (
          <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
            {order.buyer.email}
          </p>
        ) : null}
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
];

export default function SellerSalesView() {
  const [tab, setTab] = useState<"sales" | "payments">("sales");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [actionTarget, setActionTarget] = useState<ActionTarget | null>(null);

  const [result, setResult] = useState<SalesResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextSearch = searchInput.trim();
      setSearch(nextSearch);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const requestKey = `${page}|${status}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getSellerSales({
      page,
      limit: PAGE_SIZE,
      status,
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
              : "We couldn't load your sales right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, page, status]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  const loadedOrders = current?.data.data ?? [];
  const searchNeedle = search.toLowerCase();
  const orders = searchNeedle
    ? loadedOrders.filter((order) =>
        [
          order.id,
          order.orderNumber ?? "",
          order.listing.title,
          order.buyer?.name ?? "",
          order.buyer?.email ?? "",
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
  const hasActiveFilters = Boolean(search) || status !== "all";

  const columns: DataTableColumn<Order>[] = [
    ...SALES_COLUMNS,
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "full",
      className: "text-right",
      headerClassName: "text-right",
      cell: (order) => {
        const canShip = canShipOrder(order);
        const canDeliver = canDeliverOrder(order);

        if (!canShip && !canDeliver) {
          return (
            <span className="text-xs text-slate-400">No action needed</span>
          );
        }

        return (
          <div className="flex flex-wrap gap-2 lg:justify-end">
            {canShip ? (
              <button
                type="button"
                onClick={() => setActionTarget({ type: "ship", order })}
                className={cn(subtleButtonClass, "w-full lg:w-auto")}
              >
                <Truck className="size-3.5" aria-hidden="true" />
                Mark as shipped
              </button>
            ) : null}
            {canDeliver ? (
              <button
                type="button"
                onClick={() => setActionTarget({ type: "deliver", order })}
                className={cn(subtleButtonClass, "w-full lg:w-auto")}
              >
                <PackageCheck className="size-3.5" aria-hidden="true" />
                Mark as delivered
              </button>
            ) : null}
          </div>
        );
      },
    },
  ];

  const statusFilter: SearchFilterSelect = {
    id: "seller-sales-status-filter",
    label: "Filter sales by status",
    value: status,
    onChange: (value) => {
      setStatus(value as StatusFilter);
      setPage(1);
    },
    options: STATUS_OPTIONS,
  };

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("all");
    setPage(1);
  }

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  function retry() {
    setError(null);
    refresh();
  }

  async function handleActionConfirm() {
    if (!actionTarget) return;
    const { type, order } = actionTarget;

    if (type === "ship") {
      await markOrderShipped(order.id);
      toast.success("Order marked as shipped.");
    } else {
      await markOrderDelivered(order.id);
      toast.success("Order marked as delivered.");
    }

    refresh();
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Seller workspace"
        title="My Sales"
        description="Follow orders sold through your storefront and keep buyers updated on delivery."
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

      <div
        role="tablist"
        aria-label="Sales and payments"
        className={cn(
          panelClass,
          "inline-flex w-full gap-1 p-1.5 sm:w-auto",
        )}
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "sales"}
          onClick={() => setTab("sales")}
          className={cn(
            "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 sm:flex-none",
            tab === "sales"
              ? "bg-brand-600 text-white shadow-md shadow-brand-600/20"
              : "text-slate-600 hover:bg-slate-50 hover:text-ink",
          )}
        >
          <Package className="size-3.5" aria-hidden="true" />
          Sales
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
          scope="sales"
          reloadSignal={reloadKey}
          title="Payment history"
          description="Payments received from buyers for your sales, including pending, paid, failed and refunded charges."
          emptyTitle="No payments yet"
          emptyDescription="When a buyer pays for one of your listings, the transaction will appear here."
        />
      ) : errorMessage ? (
        <ErrorState
          title="We couldn't load your sales"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <SearchFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchLabel="Search sales"
            searchPlaceholder="Search by order ID, listing or buyer…"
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

          <DataTable<Order>
            columns={columns}
            rows={orders}
            getRowKey={(order) => order.id}
            loading={loading}
            skeletonRows={PAGE_SIZE}
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  icon={PackageSearch}
                  title="No sales match your filters"
                  description={
                    search
                      ? `We couldn't find any sales matching “${search}”${
                          status !== "all" ? ` with the “${status}” status` : ""
                        }. Try a different search or clear the filters.`
                      : "You don't have any sales with this status right now."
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
                  title="No sales yet"
                  description="When a buyer orders one of your listings, it will appear here so you can ship it and track delivery."
                />
              )
            }
            footer={
              !loading && current && loadedOrders.length > 0 && pagination ? (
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

      <ConfirmDialog
        open={Boolean(actionTarget)}
        onOpenChange={(open) => {
          if (!open) setActionTarget(null);
        }}
        title={
          actionTarget?.type === "ship"
            ? "Mark this order as shipped?"
            : "Mark this order as delivered?"
        }
        description={
          actionTarget ? (
            actionTarget.type === "ship" ? (
              <>
                Confirm you&apos;re dispatching{" "}
                <span className="font-semibold text-ink">
                  {actionTarget.order.listing.title}
                </span>{" "}
                to {actionTarget.order.buyer?.name || "the buyer"}.
              </>
            ) : (
              <>
                Confirm{" "}
                <span className="font-semibold text-ink">
                  {actionTarget.order.listing.title}
                </span>{" "}
                was handed over to {actionTarget.order.buyer?.name || "the buyer"}.
              </>
            )
          ) : (
            ""
          )
        }
        confirmLabel={
          actionTarget?.type === "ship"
            ? "Yes, mark as shipped"
            : "Yes, mark as delivered"
        }
        cancelLabel="Not yet"
        onConfirm={handleActionConfirm}
      />
    </div>
  );
}

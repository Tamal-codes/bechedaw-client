"use client";

import {
  CalendarDays,
  Eye,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShoppingBag,
  Undo2,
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
import SearchFilterBar, {
  type SearchFilterSelect,
} from "@/components/dashboard/SearchFilterBar";
import SideDrawer from "@/components/dashboard/SideDrawer";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import UserAvatar from "@/components/dashboard/UserAvatar";
import {
  dangerButtonClass,
  panelClass,
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import { RefundRequestedBadge } from "@/components/dashboard/admin/AdminBadges";
import {
  getAdminOrderDetail,
  getAdminOrders,
  refundAdminOrder,
} from "@/lib/services/admin";
import {
  cn,
  formatBDT,
  formatDate,
  formatDateTime,
  shortOrderId,
} from "@/lib/format";
import type {
  AdminOrder,
  AdminOrderDetail,
  PaginatedAdminOrders,
} from "@/lib/types/admin";
import type {
  OrderStatus,
  PaymentStatus,
} from "@/lib/types/user";

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 350;

type StatusFilter = OrderStatus | "all";
type PaymentFilter = PaymentStatus | "all";

const STATUS_OPTIONS: Array<{ label: string; value: StatusFilter }> = [
  { label: "All order statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Refunded", value: "refunded" },
];

const PAYMENT_OPTIONS: Array<{ label: string; value: PaymentFilter }> = [
  { label: "All payments", value: "all" },
  { label: "Unpaid", value: "unpaid" },
  { label: "Pending", value: "pending" },
  { label: "Paid", value: "paid" },
  { label: "Failed", value: "failed" },
  { label: "Refunded", value: "refunded" },
];

type OrdersResult = {
  key: string;
  data: PaginatedAdminOrders;
};

type DetailResult = {
  key: string;
  data: AdminOrderDetail;
};

function PartyCard({
  label,
  name,
  email,
  phone,
  businessName,
  image,
}: {
  label: string;
  name: string;
  email?: string;
  phone?: string;
  businessName?: string;
  image?: string | null;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
        {label}
      </p>
      <div className="mt-2.5 flex items-start gap-3">
        <UserAvatar name={name} image={image} size="md" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">
            {businessName ?? name}
          </p>
          {businessName ? (
            <p className="mt-0.5 text-xs text-slate-500">{name}</p>
          ) : null}
          {email ? (
            <p className="mt-1 flex items-center gap-1.5 break-all text-[11px] text-slate-500">
              <Mail className="size-3 shrink-0" aria-hidden="true" />
              {email}
            </p>
          ) : null}
          {phone ? (
            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500">
              <Phone className="size-3 shrink-0" aria-hidden="true" />
              {phone}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function OrderDetails({
  order,
  onRefund,
}: {
  order: AdminOrderDetail;
  onRefund: () => void;
}) {
  const shipping = order.shippingAddress;
  const hasShipping =
    shipping &&
    [
      shipping.fullName,
      shipping.phone,
      shipping.address,
      shipping.city,
      shipping.notes,
    ].some((part) => part.trim());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={order.orderStatus} kind="order" />
        <StatusBadge status={order.paymentStatus} kind="payment" />
        {order.refundRequested ? <RefundRequestedBadge /> : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <PartyCard
          label="Buyer"
          name={order.buyer.name}
          email={order.buyer.email}
          phone={order.buyer.phone}
          image={order.buyer.avatar}
        />
        <PartyCard
          label="Seller"
          name={order.seller.name}
          email={order.seller.email}
          phone={order.seller.phone}
          businessName={order.seller.businessName}
          image={order.seller.avatar}
        />
      </div>

      <div className="rounded-2xl border border-slate-200/80 p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          Listing
        </p>
        <div className="mt-2.5 flex items-center gap-3">
          <ListingThumb
            image={order.listing.image}
            title={order.listing.title}
            className="size-14 rounded-xl"
          />
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-semibold text-ink">
              {order.listing.title}
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              {order.listing.category ?? "Marketplace find"}
            </p>
          </div>
          <p className="shrink-0 text-sm font-semibold text-ink">
            {formatBDT(order.amount)}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            Order date
          </dt>
          <dd className="mt-1 text-sm text-slate-700">
            {formatDateTime(order.createdAt)}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            Payment method
          </dt>
          <dd className="mt-1 text-sm text-slate-700">
            {order.paymentMethod ?? "Not recorded"}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            Amount
          </dt>
          <dd className="mt-1 text-sm font-semibold text-ink">
            {formatBDT(order.amount)}
          </dd>
        </div>
        <div>
          <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            Refunded
          </dt>
          <dd className="mt-1 text-sm text-slate-700">
            {order.refundedAt ? formatDateTime(order.refundedAt) : "No"}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            Shipping address
          </dt>
          <dd className="mt-1 flex items-start gap-1.5 text-sm leading-relaxed text-slate-700">
            <MapPin
              className="mt-0.5 size-3.5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            {hasShipping ? (
              <span>
                {[shipping.fullName, shipping.phone]
                  .filter(Boolean)
                  .join(" · ")}
                {(shipping.fullName || shipping.phone) && shipping.address
                  ? " — "
                  : ""}
                {[shipping.address, shipping.city]
                  .filter(Boolean)
                  .join(", ")}
                {shipping.notes ? (
                  <span className="mt-1 block text-xs text-slate-500">
                    Note: {shipping.notes}
                  </span>
                ) : null}
              </span>
            ) : (
              order.deliveryAddress ?? "No shipping address on file"
            )}
          </dd>
        </div>
      </dl>

      {order.refundRequested && order.refundReason ? (
        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/70 p-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-rose-600">
              Refund request
            </p>
            <RefundRequestedBadge />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-rose-900">
            {order.refundReason}
          </p>
        </div>
      ) : null}

      {order.paymentStatus === "paid" ? (
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">Refund payment</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                Returns {formatBDT(order.amount)} to the buyer through Stripe.
                This cannot be undone.
              </p>
            </div>
            <button
              type="button"
              onClick={onRefund}
              className={cn(dangerButtonClass, "h-10 px-4 text-xs")}
            >
              <Undo2 className="size-3.5" aria-hidden="true" />
              Refund
            </button>
          </div>
        </div>
      ) : null}

      <div>
        <h4 className="text-sm font-semibold text-ink">Payment history</h4>
        {order.payments.length > 0 ? (
          <ul className="mt-3 space-y-2.5">
            {order.payments.map((payment, index) => (
              <li
                key={`${payment.transactionId}-${index}`}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="break-all font-mono text-[11px] font-semibold text-ink">
                    {payment.transactionId || "No transaction ID"}
                  </p>
                  <StatusBadge
                    status={payment.status}
                    kind="transaction"
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                  <span className="font-semibold text-ink">
                    {formatBDT(payment.amount)}
                  </span>
                  <span>{payment.method || "—"}</span>
                  {payment.createdAt ? (
                    <span>{formatDateTime(payment.createdAt)}</span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-slate-400">
            No payment records are attached to this order.
          </p>
        )}
      </div>

      {order.timeline && order.timeline.length > 0 ? (
        <div>
          <h4 className="text-sm font-semibold text-ink">Order timeline</h4>
          <ol className="mt-3 space-y-3">
            {order.timeline.map((event, index) => (
              <li key={`${event.status}-${index}`} className="flex gap-3">
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-500" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={event.status} kind="order" />
                    {event.timestamp ? (
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(event.timestamp)}
                      </span>
                    ) : null}
                  </div>
                  {event.description || event.label ? (
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {event.description ?? event.label}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div>
          <h4 className="text-sm font-semibold text-ink">Order timeline</h4>
          <p className="mt-2 text-xs text-slate-400">
            No timeline events recorded for this order yet.
          </p>
        </div>
      )}
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading order details">
      <div className="flex gap-2">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-5 w-16" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={index}
            className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4"
          >
            <Skeleton className="h-2.5 w-12" />
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-3 rounded-2xl border border-slate-200/80 p-4">
        <Skeleton className="h-2.5 w-12" />
        <div className="flex items-center gap-3">
          <Skeleton className="size-14 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-2.5 w-14" />
            <Skeleton className="h-3.5 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminOrdersView() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [paymentStatus, setPaymentStatus] = useState<PaymentFilter>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [detailResult, setDetailResult] = useState<DetailResult | null>(null);
  const [detailError, setDetailError] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const [detailReloadKey, setDetailReloadKey] = useState(0);
  const [refundTarget, setRefundTarget] = useState<AdminOrder | null>(null);

  const [result, setResult] = useState<OrdersResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const requestKey = `${page}|${status}|${paymentStatus}|${from}|${to}|${search}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getAdminOrders({
      search,
      status,
      paymentStatus,
      from,
      to,
      page,
      limit: PAGE_SIZE,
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
              : "We couldn't load orders right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, search, status, paymentStatus, from, to, page]);

  const selectedOrderId = selectedOrder?.id ?? null;
  const detailKey = selectedOrderId
    ? `${selectedOrderId}|${detailReloadKey}`
    : null;

  useEffect(() => {
    if (!selectedOrderId) return;
    let cancelled = false;
    const key = `${selectedOrderId}|${detailReloadKey}`;

    getAdminOrderDetail(selectedOrderId)
      .then((response) => {
        if (cancelled) return;
        setDetailResult({ key, data: response.data });
        setDetailError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setDetailError({
          key,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load this order's details. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [selectedOrderId, detailReloadKey]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  const orders = current?.data.data ?? [];
  const pagination = current?.data.pagination ?? null;
  const totalPages =
    pagination?.totalPages ??
    Math.max(1, Math.ceil((pagination?.total ?? 0) / PAGE_SIZE));
  const hasActiveFilters =
    Boolean(search) ||
    status !== "all" ||
    paymentStatus !== "all" ||
    Boolean(from) ||
    Boolean(to);

  const detailLoading =
    Boolean(detailKey) &&
    detailResult?.key !== detailKey &&
    detailError?.key !== detailKey;
  const detailCurrent =
    detailKey && detailResult?.key === detailKey ? detailResult.data : null;
  const detailErrorMessage =
    detailKey && detailError?.key === detailKey ? detailError.message : null;
  const drawerOrder: AdminOrder | null = detailCurrent ?? selectedOrder;

  const statusFilter: SearchFilterSelect = {
    id: "admin-order-status",
    label: "Filter orders by status",
    value: status,
    onChange: (value) => {
      setStatus(value as StatusFilter);
      setPage(1);
    },
    options: STATUS_OPTIONS,
    className: "lg:w-44",
  };

  const paymentFilter: SearchFilterSelect = {
    id: "admin-order-payment",
    label: "Filter orders by payment status",
    value: paymentStatus,
    onChange: (value) => {
      setPaymentStatus(value as PaymentFilter);
      setPage(1);
    },
    options: PAYMENT_OPTIONS,
    className: "lg:w-40",
  };

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("all");
    setPaymentStatus("all");
    setFrom("");
    setTo("");
    setPage(1);
  }

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  function retry() {
    setError(null);
    refresh();
  }

  function openOrder(order: AdminOrder) {
    setSelectedOrder(order);
    setDetailError(null);
  }

  function closeDrawer() {
    setSelectedOrder(null);
    setDetailError(null);
  }

  function retryDetail() {
    setDetailError(null);
    setDetailReloadKey((value) => value + 1);
  }

  async function runRefund() {
    if (!refundTarget) return;
    const response = await refundAdminOrder(refundTarget.id);
    toast.success(
      response.message ||
        `Refund processed for ${shortOrderId(
          refundTarget.id,
          refundTarget.orderNumber,
        )}.`,
    );
    if (selectedOrder?.id === refundTarget.id) {
      setDetailReloadKey((value) => value + 1);
    }
    refresh();
  }

  const columns: DataTableColumn<AdminOrder>[] = [
    {
      key: "order",
      header: "Order",
      mobile: "primary",
      className: "min-w-[190px]",
      cell: (order) => (
        <div>
          <p className="font-semibold text-ink">
            {shortOrderId(order.id, order.orderNumber)}
          </p>
          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
            {order.buyer.name}
            {order.buyer.email ? ` · ${order.buyer.email}` : ""}
          </p>
          <p className="mt-1 text-[11px] text-slate-400 2xl:hidden">
            {formatDate(order.createdAt)}
          </p>
          {order.refundRequested ? (
            <RefundRequestedBadge className="mt-1.5" />
          ) : null}
        </div>
      ),
    },
    {
      key: "listing",
      header: "Listing",
      mobileLabel: "Listing",
      className: "min-w-[215px]",
      cell: (order) => (
        <div className="flex items-center gap-2.5">
          <ListingThumb
            image={order.listing.image}
            title={order.listing.title}
            className="size-10 rounded-lg"
          />
          <span className="line-clamp-2 min-w-[125px] max-w-44 text-xs font-medium text-slate-600">
            {order.listing.title}
          </span>
        </div>
      ),
    },
    {
      key: "seller",
      header: "Seller",
      mobileLabel: "Seller",
      className: "min-w-[170px]",
      cell: (order) => (
        <div className="min-w-0">
          <p className="line-clamp-1 text-xs font-semibold text-ink">
            {order.seller.businessName ?? order.seller.name}
          </p>
          {order.seller.businessName ? (
            <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
              {order.seller.name}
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
    {
      key: "date",
      header: "Date",
      mobile: "hidden",
      className: "hidden 2xl:table-cell",
      headerClassName: "hidden 2xl:table-cell",
      cell: (order) => (
        <span className="whitespace-nowrap text-xs text-slate-500">
          {formatDate(order.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "full",
      className: "text-right",
      headerClassName: "text-right",
      cell: (order) => (
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <button
            type="button"
            onClick={() => openOrder(order)}
            className={cn(subtleButtonClass, "w-full lg:w-auto")}
          >
            <Eye className="size-3.5" aria-hidden="true" />
            Details
          </button>
          {order.paymentStatus === "paid" ? (
            <button
              type="button"
              onClick={() => setRefundTarget(order)}
              className={cn(subtleButtonClass, "w-full lg:w-auto")}
            >
              <Undo2 className="size-3.5" aria-hidden="true" />
              Refund
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Orders & disputes"
        title="Orders"
        description="Oversee orders across the platform, follow delivery issues and resolve refunds."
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
          title="We couldn't load orders"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <SearchFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchLabel="Search orders"
            searchPlaceholder="Search by order ID or user name/email…"
            filters={[statusFilter, paymentFilter]}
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

          <div
            className={cn(
              panelClass,
              "flex flex-col gap-3 p-3 sm:flex-row sm:items-end sm:p-4",
            )}
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 sm:pb-3">
              <CalendarDays className="size-4 text-slate-400" aria-hidden="true" />
              Date range
            </div>
            <label className="block min-w-0 flex-1 sm:max-w-48">
              <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                From
              </span>
              <input
                type="date"
                value={from}
                max={to || undefined}
                onChange={(event) => {
                  setFrom(event.target.value);
                  setPage(1);
                }}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-ink outline-none transition focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
              />
            </label>
            <label className="block min-w-0 flex-1 sm:max-w-48">
              <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                To
              </span>
              <input
                type="date"
                value={to}
                min={from || undefined}
                onChange={(event) => {
                  setTo(event.target.value);
                  setPage(1);
                }}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-ink outline-none transition focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"
              />
            </label>
            {from || to ? (
              <button
                type="button"
                onClick={() => {
                  setFrom("");
                  setTo("");
                  setPage(1);
                }}
                className={cn(subtleButtonClass, "h-11 shrink-0 px-4 sm:ml-auto")}
              >
                <X className="size-3.5" aria-hidden="true" />
                Clear dates
              </button>
            ) : null}
          </div>

          <DataTable<AdminOrder>
            columns={columns}
            rows={orders}
            getRowKey={(order) => order.id}
            loading={loading}
            skeletonRows={PAGE_SIZE}
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No orders match your filters"
                  description={
                    search
                      ? `We couldn't find any orders matching “${search}”. Try a different search or reset the filters.`
                      : "There are no orders in this status/payment/date combination right now."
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
                  icon={ShoppingBag}
                  title="No orders yet"
                  description="Orders placed across the marketplace will appear here."
                />
              )
            }
            footer={
              !loading && current && orders.length > 0 && pagination ? (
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

      <SideDrawer
        open={Boolean(selectedOrder)}
        onClose={closeDrawer}
        title={
          drawerOrder
            ? shortOrderId(drawerOrder.id, drawerOrder.orderNumber)
            : "Order details"
        }
        description={drawerOrder?.buyer.name}
        footer={
          <>
            <button
              type="button"
              onClick={closeDrawer}
              className={cn(secondaryButtonClass, "w-full sm:w-auto")}
            >
              Close
            </button>
            {drawerOrder?.paymentStatus === "paid" ? (
              <button
                type="button"
                onClick={() => setRefundTarget(drawerOrder)}
                className={cn(dangerButtonClass, "w-full sm:w-auto")}
              >
                <Undo2 className="size-4" aria-hidden="true" />
                Refund order
              </button>
            ) : null}
          </>
        }
      >
        {detailLoading ? (
          <DetailsSkeleton />
        ) : detailErrorMessage ? (
          <ErrorState
            title="We couldn't load this order"
            message={detailErrorMessage}
            onRetry={retryDetail}
          />
        ) : detailCurrent ? (
          <OrderDetails
            order={detailCurrent}
            onRefund={() => setRefundTarget(detailCurrent)}
          />
        ) : null}
      </SideDrawer>

      <ConfirmDialog
        open={Boolean(refundTarget)}
        onOpenChange={(open) => {
          if (!open) setRefundTarget(null);
        }}
        title={`Refund ${refundTarget ? shortOrderId(refundTarget.id, refundTarget.orderNumber) : "this order"}?`}
        description={
          refundTarget
            ? `This returns ${formatBDT(refundTarget.amount)} to the buyer through Stripe. The money is returned to the buyer and this cannot be undone.`
            : ""
        }
        confirmLabel="Refund via Stripe"
        variant="danger"
        onConfirm={runRefund}
      />
    </div>
  );
}

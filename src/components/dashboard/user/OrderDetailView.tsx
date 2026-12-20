"use client";

import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  Mail,
  MapPin,
  PackageCheck,
  PackageSearch,
  Phone,
  Star,
  Store,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import ListingThumb from "@/components/dashboard/ListingThumb";
import PageHeader from "@/components/dashboard/PageHeader";
import ReviewDialog from "@/components/dashboard/user/ReviewDialog";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import UserAvatar from "@/components/dashboard/UserAvatar";
import {
  dangerButtonClass,
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { ApiError } from "@/lib/api";
import {
  cn,
  formatBDT,
  formatDate,
  formatDateTime,
  shortOrderId,
} from "@/lib/format";
import { printOrderReceipt } from "@/lib/receipt";
import {
  cancelOrder,
  getMyReviews,
  getOrderById,
  markOrderDelivered,
} from "@/lib/services/user";
import type {
  Order,
  OrderStatus,
  OrderTimelineEvent,
  UserReview,
} from "@/lib/types/user";

type TimelineStepDefinition = {
  status: Exclude<OrderStatus, "cancelled">;
  label: string;
  description: string;
  waiting: string;
};

const BASE_STEPS: TimelineStepDefinition[] = [
  {
    status: "pending",
    label: "Order placed",
    description:
      "We received your order and shared it with the seller for confirmation.",
    waiting: "We'll record this step as soon as your order is placed.",
  },
  {
    status: "confirmed",
    label: "Order confirmed",
    description:
      "The seller confirmed your order and is getting it ready for dispatch.",
    waiting: "Waiting for the seller to confirm your order.",
  },
  {
    status: "shipped",
    label: "Shipped",
    description:
      "Your item is on its way. Once it arrives, mark the order as delivered.",
    waiting: "The seller hasn't shipped this item yet.",
  },
  {
    status: "delivered",
    label: "Delivered",
    description:
      "The item was handed over to you. You can now leave a review for the seller.",
    waiting:
      "Once the order ships, you'll be able to mark it as delivered after it arrives.",
  },
];

function buildFallbackTimeline(order: Order): OrderTimelineEvent[] {
  if (order.orderStatus === "cancelled") {
    return [
      { status: "pending", timestamp: order.createdAt },
      {
        status: "cancelled",
        timestamp: order.updatedAt ?? order.createdAt,
      },
    ];
  }

  const currentIndex = BASE_STEPS.findIndex(
    (step) => step.status === order.orderStatus,
  );
  const upto = currentIndex >= 0 ? currentIndex : 0;

  return BASE_STEPS.slice(0, upto + 1).map((step) => ({
    status: step.status,
    timestamp:
      step.status === "pending"
        ? order.createdAt
        : step.status === "delivered"
          ? (order.deliveredAt ?? null)
          : null,
  }));
}

function TimelineStep({
  variant,
  isLast = false,
  title,
  description,
  timestamp,
  currentBadge,
}: {
  variant: "done" | "upcoming" | "cancelled";
  isLast?: boolean;
  title: string;
  description: string;
  timestamp?: string | null;
  currentBadge?: string;
}) {
  const lineClass =
    variant === "done"
      ? "bg-brand-200"
      : variant === "cancelled"
        ? "bg-rose-200"
        : "bg-slate-200";
  const circleClass =
    variant === "done"
      ? "bg-brand-600 text-white ring-brand-100"
      : variant === "cancelled"
        ? "bg-rose-500 text-white ring-rose-100"
        : "border border-slate-200 bg-white text-slate-300 ring-slate-50";

  return (
    <li className="relative flex gap-4 pb-7 last:pb-0">
      {!isLast ? (
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-4 top-8 h-[calc(100%-2rem)] w-0.5 -translate-x-1/2 rounded-full",
            lineClass,
          )}
        />
      ) : null}
      <span
        className={cn(
          "relative z-10 grid size-8 shrink-0 place-items-center rounded-full ring-4",
          circleClass,
        )}
      >
        {variant === "done" ? (
          <Check className="size-4" aria-hidden="true" />
        ) : variant === "cancelled" ? (
          <X className="size-4" aria-hidden="true" />
        ) : (
          <span className="size-2 rounded-full bg-slate-300" aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p
            className={cn(
              "text-sm font-semibold",
              variant === "upcoming"
                ? "text-slate-400"
                : variant === "cancelled"
                  ? "text-rose-700"
                  : "text-ink",
            )}
          >
            {title}
          </p>
          {currentBadge ? (
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-brand-700 ring-1 ring-brand-100">
              {currentBadge}
            </span>
          ) : null}
        </div>
        <p
          className={cn(
            "mt-1 text-xs leading-relaxed",
            variant === "upcoming"
              ? "text-slate-400"
              : variant === "cancelled"
                ? "text-rose-800/80"
                : "text-slate-500",
          )}
        >
          {description}
        </p>
        {timestamp && variant !== "upcoming" ? (
          <p className="mt-1.5 text-[11px] font-medium text-slate-400">
            {formatDateTime(timestamp)}
          </p>
        ) : null}
      </div>
    </li>
  );
}

function OrderDetailSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading order details"
      className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:gap-6"
    >
      <span className="sr-only">Loading order details…</span>
      <div className="space-y-5 xl:space-y-6">
        <div className={cn(panelClass, "p-5 sm:p-6")}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <Skeleton className="size-24 shrink-0 rounded-2xl sm:size-28" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-6 w-3/4 rounded-lg" />
              <Skeleton className="h-3.5 w-1/2" />
              <div className="flex gap-4 pt-1">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3.5 w-20" />
              </div>
            </div>
            <Skeleton className="h-20 w-full shrink-0 rounded-2xl sm:w-32" />
          </div>
        </div>
        <div className={cn(panelClass, "p-5 sm:p-6")}>
          <Skeleton className="h-5 w-36 rounded-lg" />
          <Skeleton className="mt-2 h-3 w-56" />
          <div className="mt-6 space-y-6">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="flex gap-4">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32 rounded-md" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="space-y-5 xl:space-y-6">
        <div className={cn(panelClass, "space-y-4 p-5 sm:p-6")}>
          <Skeleton className="h-5 w-40 rounded-lg" />
          <div className="space-y-3 pt-2">
            {[0, 1, 2].map((item) => (
              <div key={item} className="flex justify-between gap-4">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3.5 w-20" />
              </div>
            ))}
          </div>
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
        <div className={cn(panelClass, "space-y-4 p-5 sm:p-6")}>
          <Skeleton className="h-5 w-40 rounded-lg" />
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32 rounded-md" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-3.5 w-48" />
          <Skeleton className="h-3.5 w-36" />
        </div>
      </div>
    </div>
  );
}

type DetailResult = {
  key: string;
  order: Order;
};

type DetailError = {
  key: string;
  message: string;
  status: number;
};

type ReviewsResult = {
  key: string;
  reviews: UserReview[];
};

type ReviewsError = {
  key: string;
  message: string;
};

type OrderDetailViewProps = {
  orderId: string;
  buyer: { name: string; email: string };
  backHref?: string;
  backLabel?: string;
};

export default function OrderDetailView({
  orderId,
  buyer,
  backHref = "/dashboard/user/orders",
  backLabel = "Back to my orders",
}: OrderDetailViewProps) {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<DetailResult | null>(null);
  const [error, setError] = useState<DetailError | null>(null);
  const [reviewsReloadKey, setReviewsReloadKey] = useState(0);
  const [reviewsResult, setReviewsResult] = useState<ReviewsResult | null>(
    null,
  );
  const [reviewsError, setReviewsError] = useState<ReviewsError | null>(null);
  const [reviewedOrderId, setReviewedOrderId] = useState<string | null>(null);
  const [deliverOpen, setDeliverOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  const requestKey = `${orderId}|${reloadKey}`;
  const reviewsRequestKey = `${orderId}|reviews|${reviewsReloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getOrderById(orderId)
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          order: response.data,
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
              : "We couldn't load this order right now. Please try again.",
          status: caught instanceof ApiError ? caught.status : 0,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, orderId]);

  useEffect(() => {
    let cancelled = false;

    getMyReviews()
      .then((response) => {
        if (cancelled) return;
        setReviewsResult({
          key: reviewsRequestKey,
          reviews: response.data,
        });
        setReviewsError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setReviewsError({
          key: reviewsRequestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't check your review status for this order.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [reviewsRequestKey]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const currentError = error?.key === requestKey ? error : null;
  const order = current?.order ?? null;

  const reviewsLoading =
    reviewsResult?.key !== reviewsRequestKey &&
    reviewsError?.key !== reviewsRequestKey;
  const reviewsCheckFailed = reviewsError?.key === reviewsRequestKey;
  const reviewsForOrder =
    reviewsResult?.key === reviewsRequestKey ? reviewsResult.reviews : [];
  const reviewedFromList = order
    ? reviewsForOrder.some(
        (review) => review.orderId === order.id || review.orderId === orderId,
      )
    : false;
  const reviewedLocally = reviewedOrderId === orderId;
  const isReviewed = reviewedLocally || reviewedFromList;

  const orderCode = order ? shortOrderId(order.id, order.orderNumber) : null;
  const canMarkDelivered = order?.orderStatus === "shipped";
  const canCancel =
    order?.orderStatus === "pending" && order?.paymentStatus !== "paid";
  const canReview =
    order?.orderStatus === "delivered" &&
    !isReviewed &&
    !reviewsLoading &&
    !reviewsCheckFailed;
  const isPaid = order?.paymentStatus === "paid";
  const firstPayment = order?.payments?.[0] ?? null;

  function retry() {
    setError(null);
    setReloadKey((value) => value + 1);
  }

  function refreshOrder() {
    setReloadKey((value) => value + 1);
  }

  function handleDownloadReceipt() {
    if (!order) return;
    try {
      printOrderReceipt(order, buyer);
      toast.success("Receipt ready — print it or choose “Save as PDF”.");
    } catch (caught) {
      toast.error(
        caught instanceof Error && caught.message
          ? caught.message
          : "We couldn't open the receipt. Please try again.",
      );
    }
  }

  async function handleMarkDelivered() {
    if (!order) return;
    await markOrderDelivered(order.id);
    toast.success(
      "Order marked as delivered. You can now leave a review for the seller.",
    );
    refreshOrder();
  }

  async function handleCancelOrder() {
    if (!order) return;
    await cancelOrder(order.id);
    toast.success("Order cancelled.");
    refreshOrder();
  }

  function handleReviewSubmitted() {
    setReviewedOrderId(orderId);
    setReviewOpen(false);
    setReviewsReloadKey((value) => value + 1);
  }

  function handleReviewConflict() {
    setReviewedOrderId(orderId);
    setReviewsReloadKey((value) => value + 1);
  }

  const events: OrderTimelineEvent[] = order
    ? order.timeline && order.timeline.length > 0
      ? order.timeline
      : buildFallbackTimeline(order)
    : [];

  const unitPrice = order
    ? Number(order.unitPrice ?? order.listing.price) || 0
    : 0;
  const quantity = order ? Math.max(1, Number(order.quantity) || 1) : 1;
  const subtotal = order
    ? Number(order.subtotal ?? unitPrice * quantity) || 0
    : 0;
  const shippingFee = order ? Number(order.shippingFee ?? 0) || 0 : 0;
  const discount = order ? Number(order.discount ?? 0) || 0 : 0;

  const cancelledEvents = order
    ? {
        pending: events.find((event) => event.status === "pending"),
        cancelled: events.find((event) => event.status === "cancelled"),
      }
    : null;
  const currentStepIndex = order
    ? BASE_STEPS.findIndex((step) => step.status === order.orderStatus)
    : -1;

  const seller = order?.seller;
  const sellerName = seller?.businessName || seller?.name || "Bechedaw seller";

  return (
    <div className="space-y-5 sm:space-y-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-slate-500 transition hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {backLabel}
      </Link>

      <PageHeader
        eyebrow="Order details"
        title={orderCode ? `Order ${orderCode}` : "Order details"}
        description={
          order
            ? `Placed on ${formatDate(order.createdAt)}${
                order.seller?.businessName
                  ? ` with ${order.seller.businessName}`
                  : ""
              }. Track the delivery journey and manage this order below.`
            : "We're pulling up the details for this order."
        }
        action={
          order ? (
            <>
              {isPaid ? (
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  className={secondaryButtonClass}
                >
                  <Download className="size-4" aria-hidden="true" />
                  Download receipt
                </button>
              ) : null}
              {canCancel ? (
                <button
                  type="button"
                  onClick={() => setCancelOpen(true)}
                  className={dangerButtonClass}
                >
                  <X className="size-4" aria-hidden="true" />
                  Cancel order
                </button>
              ) : null}
              {canMarkDelivered ? (
                <button
                  type="button"
                  onClick={() => setDeliverOpen(true)}
                  className={primaryButtonClass}
                >
                  <PackageCheck className="size-4" aria-hidden="true" />
                  Mark as Delivered
                </button>
              ) : null}
              {canReview ? (
                <button
                  type="button"
                  onClick={() => setReviewOpen(true)}
                  className={primaryButtonClass}
                >
                  <Star className="size-4" aria-hidden="true" />
                  Leave a Review
                </button>
              ) : null}
              {order.orderStatus === "delivered" && isReviewed ? (
                <span className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Reviewed
                </span>
              ) : null}
            </>
          ) : undefined
        }
      />

      {loading ? <OrderDetailSkeleton /> : null}

      {currentError ? (
        currentError.status === 404 ? (
          <section className={cn(panelClass, "p-4 sm:p-6")}>
            <EmptyState
              icon={PackageSearch}
              title="Order not found"
              description="We couldn't find that order in your account. It may have been removed, or the link might be incorrect."
              action={
                <Link
                  href={backHref}
                  className={primaryButtonClass}
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  {backLabel}
                </Link>
              }
            />
          </section>
        ) : (
          <ErrorState
            title="We couldn't load this order"
            message={currentError.message}
            onRetry={retry}
          />
        )
      ) : null}

      {order ? (
        <>
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:gap-6">
            <div className="space-y-5 xl:space-y-6">
              {/* Listing details */}
              <section className={cn(panelClass, "p-5 sm:p-6")}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <ListingThumb
                    image={order.listing.image}
                    title={order.listing.title}
                    className="size-24 rounded-2xl sm:size-28"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {order.listing.category ? (
                        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-100">
                          {order.listing.category}
                        </span>
                      ) : null}
                      {order.listing.condition ? (
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
                          {order.listing.condition}
                        </span>
                      ) : null}
                    </div>
                    <h2 className="mt-2.5 text-lg font-semibold leading-snug tracking-[-0.03em] text-ink sm:text-xl">
                      {order.listing.title}
                    </h2>
                    {order.listing.location ? (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin
                          className="size-3.5 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                        {order.listing.location}
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>
                        Unit price{" "}
                        <span className="font-semibold text-ink">
                          {formatBDT(unitPrice)}
                        </span>
                      </span>
                      <span>
                        Quantity{" "}
                        <span className="font-semibold text-ink">
                          {quantity}
                        </span>
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0 rounded-2xl bg-brand-50/70 px-4 py-3 ring-1 ring-brand-100/70 sm:text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-700">
                      Order total
                    </p>
                    <p className="mt-1 whitespace-nowrap text-xl font-semibold tracking-[-0.035em] text-ink">
                      {formatBDT(order.amount)}
                    </p>
                    <StatusBadge
                      status={order.paymentStatus}
                      kind="payment"
                      className="mt-2 sm:ml-auto"
                    />
                  </div>
                </div>
              </section>

              {/* Order timeline */}
              <section className={cn(panelClass, "p-5 sm:p-6")}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold tracking-[-0.02em] text-ink">
                      Order timeline
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      Every step from checkout to your doorstep.
                    </p>
                  </div>
                  <StatusBadge status={order.orderStatus} kind="order" />
                </div>

                <div className="mt-5">
                  {order.orderStatus === "cancelled" && cancelledEvents ? (
                    <ol>
                      <TimelineStep
                        variant="done"
                        title="Order placed"
                        description="Your order was submitted and shared with the seller."
                        timestamp={
                          cancelledEvents.pending?.timestamp ?? order.createdAt
                        }
                      />
                      <TimelineStep
                        variant="cancelled"
                        isLast
                        title="Order cancelled"
                        description={
                          cancelledEvents.cancelled?.description ??
                          "This order was cancelled. Any payment already collected is refunded to your original payment method."
                        }
                        timestamp={
                          cancelledEvents.cancelled?.timestamp ??
                          order.updatedAt
                        }
                      />
                    </ol>
                  ) : (
                    <ol>
                      {BASE_STEPS.map((step, index) => {
                        const event = events.find(
                          (item) => item.status === step.status,
                        );
                        const reached = event
                          ? true
                          : currentStepIndex >= 0 &&
                            index <= currentStepIndex;
                        const isCurrent = step.status === order.orderStatus;
                        const showCurrentBadge =
                          isCurrent && order.orderStatus !== "delivered";

                        return (
                          <TimelineStep
                            key={step.status}
                            variant={reached ? "done" : "upcoming"}
                            isLast={index === BASE_STEPS.length - 1}
                            title={step.label}
                            description={
                              reached
                                ? (event?.description ?? step.description)
                                : step.waiting
                            }
                            timestamp={
                              reached ? (event?.timestamp ?? null) : null
                            }
                            currentBadge={
                              showCurrentBadge ? "Current step" : undefined
                            }
                          />
                        );
                      })}
                    </ol>
                  )}
                </div>

                {order.orderStatus === "delivered" ? (
                  <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-emerald-800">
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <p>
                      {order.deliveredAt ? (
                        <>
                          Delivered on{" "}
                          <span className="font-semibold">
                            {formatDateTime(order.deliveredAt)}
                          </span>
                          .{" "}
                        </>
                      ) : null}
                      {isReviewed
                        ? "You've already shared a review for this order — thank you!"
                        : "Enjoying it? Leave a review to help other buyers shop with confidence."}
                    </p>
                  </div>
                ) : null}
              </section>
            </div>

            <div className="space-y-5 xl:space-y-6">
              {/* Payment summary */}
              <section className={cn(panelClass, "p-5 sm:p-6")}>
                <h2 className="text-base font-semibold tracking-[-0.02em] text-ink">
                  Payment summary
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Amounts for this order in Bangladeshi Taka (BDT).
                </p>

                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">
                      Subtotal ({quantity}{" "}
                      {quantity === 1 ? "item" : "items"})
                    </dt>
                    <dd className="font-medium text-ink">
                      {formatBDT(subtotal)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Shipping</dt>
                    <dd className="font-medium text-ink">
                      {shippingFee > 0 ? formatBDT(shippingFee) : "Free"}
                    </dd>
                  </div>
                  {discount > 0 ? (
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-500">Discount</dt>
                      <dd className="font-medium text-emerald-700">
                        − {formatBDT(discount)}
                      </dd>
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <dt className="font-semibold text-ink">Total amount</dt>
                    <dd className="text-base font-semibold tracking-[-0.02em] text-ink">
                      {formatBDT(order.amount)}
                    </dd>
                  </div>
                </dl>

                <dl className="mt-5 space-y-3 rounded-2xl bg-slate-50/80 p-4 text-xs ring-1 ring-slate-100">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Payment status</dt>
                    <dd>
                      <StatusBadge
                        status={firstPayment?.status || order.paymentStatus}
                        kind="payment"
                      />
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Transaction ID</dt>
                    <dd className="min-w-0 break-all rounded-lg bg-white px-2.5 py-1 text-right font-mono text-[11px] font-semibold text-ink ring-1 ring-slate-200/80">
                      {firstPayment?.transactionId || "—"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Payment method</dt>
                    <dd className="font-semibold text-ink">
                      {firstPayment?.method ||
                        order.paymentMethod ||
                        "Not specified"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Order ID</dt>
                    <dd className="font-semibold text-ink">{orderCode}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Placed on</dt>
                    <dd className="font-semibold text-ink">
                      {formatDate(order.createdAt)}
                    </dd>
                  </div>
                </dl>

                {order.shippingAddress ? (
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Delivery address
                    </p>
                    <div className="mt-1.5 flex items-start gap-2 text-sm leading-relaxed text-slate-600">
                      <MapPin
                        className="mt-1 size-4 shrink-0 text-brand-500"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 space-y-0.5">
                        {order.shippingAddress.fullName ||
                        order.shippingAddress.phone ? (
                          <p className="font-semibold text-ink">
                            {[order.shippingAddress.fullName, order.shippingAddress.phone]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        ) : null}
                        {order.shippingAddress.address ||
                        order.shippingAddress.city ? (
                          <p>
                            {[order.shippingAddress.address, order.shippingAddress.city]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        ) : null}
                        {order.shippingAddress.notes ? (
                          <p className="text-xs text-slate-500">
                            Note: {order.shippingAddress.notes}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ) : order.deliveryAddress ? (
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Delivery address
                    </p>
                    <p className="mt-1.5 flex items-start gap-2 text-sm leading-relaxed text-slate-600">
                      <MapPin
                        className="mt-0.5 size-4 shrink-0 text-brand-500"
                        aria-hidden="true"
                      />
                      <span>{order.deliveryAddress}</span>
                    </p>
                  </div>
                ) : null}
              </section>

              {/* Seller information */}
              <section className={cn(panelClass, "p-5 sm:p-6")}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold tracking-[-0.02em] text-ink">
                      Seller information
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      The storefront fulfilling this order.
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-brand-700 ring-1 ring-brand-100">
                    <Store className="size-3" aria-hidden="true" />
                    Seller
                  </span>
                </div>

                {seller ? (
                  <>
                    <div className="mt-4 flex items-center gap-3">
                      <UserAvatar
                        name={sellerName}
                        image={seller.avatar}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {sellerName}
                        </p>
                        {seller.businessName && seller.name ? (
                          <p className="truncate text-xs text-slate-500">
                            {seller.name}
                          </p>
                        ) : (
                          <p className="text-xs text-slate-500">
                            Bechedaw seller
                          </p>
                        )}
                      </div>
                    </div>

                    {seller.email || seller.phone ? (
                      <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-sm text-slate-600">
                        {seller.email ? (
                          <a
                            href={`mailto:${seller.email}`}
                            className="flex items-center gap-2.5 rounded-lg transition hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                          >
                            <Mail
                              className="size-4 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                            <span className="truncate">{seller.email}</span>
                          </a>
                        ) : null}
                        {seller.phone ? (
                          <a
                            href={`tel:${seller.phone.replace(/[^+\d]/g, "")}`}
                            className="flex items-center gap-2.5 rounded-lg transition hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                          >
                            <Phone
                              className="size-4 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                            <span>{seller.phone}</span>
                          </a>
                        ) : null}
                      </div>
                    ) : (
                      <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
                        The seller hasn&apos;t shared contact details for this
                        order.
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-4 rounded-2xl bg-slate-50/80 p-4 text-xs leading-relaxed text-slate-500 ring-1 ring-slate-100">
                    Seller details aren&apos;t available for this order yet.
                  </p>
                )}
              </section>
            </div>
          </div>

          <ConfirmDialog
            open={deliverOpen}
            onOpenChange={setDeliverOpen}
            title="Mark this order as delivered?"
            description={
              <>
                Please confirm you&apos;ve received{" "}
                <span className="font-semibold text-ink">
                  {order.listing.title}
                </span>
                . Marking it as delivered completes the order and unlocks
                leaving a review for the seller.
              </>
            }
            confirmLabel="Yes, I received it"
            cancelLabel="Not yet"
            onConfirm={handleMarkDelivered}
          />

          <ConfirmDialog
            open={cancelOpen}
            onOpenChange={setCancelOpen}
            title="Cancel this order?"
            description={
              <>
                This will cancel your order for{" "}
                <span className="font-semibold text-ink">
                  {order.listing.title}
                </span>
                . You can&apos;t undo this action.
              </>
            }
            confirmLabel="Yes, cancel order"
            cancelLabel="Keep order"
            variant="danger"
            onConfirm={handleCancelOrder}
          />

          {reviewOpen ? (
            <ReviewDialog
              order={order}
              onClose={() => setReviewOpen(false)}
              onSubmitted={handleReviewSubmitted}
              onConflict={handleReviewConflict}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
}

"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MapPin,
  RefreshCw,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import ListingImage from "@/components/listings/ListingImage";
import PaymentResultLayout from "@/components/payment/PaymentResultLayout";
import PaymentResultSkeleton from "@/components/payment/PaymentResultSkeleton";
import { ApiError } from "@/lib/api";
import { cn, formatBDT, formatDate, shortOrderId } from "@/lib/format";
import {
  getOrderDetail,
  isOrderPaid,
  orderNeedsConfirmation,
  type OrderDetail,
} from "@/lib/services/checkout";

/** Delays between automatic status checks while the payment is confirming. */
const POLL_DELAYS = [1500, 2000, 2500, 3000];

type SuccessState =
  | { status: "loading" }
  | { status: "ready"; order: OrderDetail }
  | { status: "error"; message: string; statusCode: number };

function OrderSummaryCard({
  order,
  muted = false,
}: {
  order: OrderDetail;
  muted?: boolean;
}) {
  const listing = order.listing;
  const image = listing?.images[0] ?? "";
  const title = listing?.title?.trim() || "Your item";
  const transactionId = order.payments[0]?.transactionId?.trim() || "";

  return (
    <div
      className={cn(
        "rounded-2xl border p-4 sm:p-5",
        muted
          ? "border-brand-100 bg-brand-50/40"
          : "border-slate-200/80 bg-slate-50/50",
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <ListingImage
          src={image}
          alt={title}
          className="aspect-[4/3] w-full rounded-2xl sm:size-24 sm:shrink-0"
          iconClassName="size-6"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={order.status} kind="order" />
            <StatusBadge status={order.paymentStatus} kind="payment" />
          </div>
          <h2 className="mt-2.5 text-base font-semibold leading-snug tracking-[-0.02em] text-ink sm:text-lg">
            {title}
          </h2>
          {listing?.location ? (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin
                className="size-3.5 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              {listing.location}
            </p>
          ) : null}
          <p className="mt-2.5 text-lg font-semibold tracking-[-0.03em] text-brand-700">
            {formatBDT(order.amount)}
          </p>
        </div>
      </div>

      <dl className="mt-5 grid gap-x-5 gap-y-3 border-t border-slate-200/70 pt-4 text-xs sm:grid-cols-2">
        <div className="flex items-center justify-between gap-3 sm:col-span-2">
          <dt className="shrink-0 text-slate-500">Transaction ID</dt>
          <dd className="min-w-0 break-all rounded-lg bg-white px-2.5 py-1 text-right font-mono text-[11px] font-semibold text-ink ring-1 ring-slate-200/80">
            {transactionId || "—"}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-500">Order reference</dt>
          <dd className="font-semibold text-ink">
            {shortOrderId(order._id)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-500">Placed on</dt>
          <dd className="font-semibold text-ink">
            {formatDate(order.createdAt)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function ResultActions({
  order,
  retryHref,
  showRetry,
}: {
  order: OrderDetail;
  retryHref: string;
  showRetry: boolean;
}) {
  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      {showRetry ? (
        <Link href={retryHref} className={cn(primaryButtonClass, "h-12 flex-1")}>
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Link>
      ) : null}
      <Link
        href={`/dashboard/user/orders/${encodeURIComponent(order._id)}`}
        className={cn(
          showRetry ? secondaryButtonClass : primaryButtonClass,
          "h-12 flex-1",
        )}
      >
        View order
        <ArrowRight
          className="size-4 transition group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>
      <Link href="/listings" className={cn(secondaryButtonClass, "h-12 flex-1")}>
        <ShoppingBag className="size-4 text-brand-600" aria-hidden="true" />
        Continue shopping
      </Link>
    </div>
  );
}

export default function PaymentSuccessView({
  orderId,
}: {
  orderId: string | null;
}) {
  const id = orderId?.trim() || "";
  const [state, setState] = useState<SuccessState>({ status: "loading" });
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;

    function stopPolling() {
      setIsPolling(false);
      setExhausted(false);
    }

    function schedule() {
      if (attempt >= POLL_DELAYS.length) {
        setIsPolling(false);
        setExhausted(true);
        return;
      }
      const delay = POLL_DELAYS[attempt] ?? 2000;
      attempt += 1;
      setIsPolling(true);
      setExhausted(false);
      timer = setTimeout(() => {
        void run();
      }, delay);
    }

    async function run() {
      try {
        const order = await getOrderDetail(id);
        if (cancelled) return;
        setState({ status: "ready", order });
        setIsRefreshing(false);

        if (isOrderPaid(order)) {
          stopPolling();
        } else if (orderNeedsConfirmation(order)) {
          schedule();
        } else {
          stopPolling();
        }
      } catch (error) {
        if (cancelled) return;
        setIsRefreshing(false);

        // A transient failure while polling: keep trying a few times.
        if (attempt > 0) {
          schedule();
          return;
        }

        const message =
          error instanceof ApiError
            ? error.message
            : error instanceof Error && error.message
              ? error.message
              : "We couldn't check your payment status right now. Please try again.";
        const statusCode = error instanceof ApiError ? error.status : 0;

        setState((previous) =>
          previous.status === "ready"
            ? previous
            : { status: "error", message, statusCode },
        );
        setIsPolling(false);
      }
    }

    void run();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [id, refreshKey]);

  function handleRetry() {
    setState({ status: "loading" });
    setIsPolling(false);
    setExhausted(false);
    setRefreshKey((value) => value + 1);
  }

  function handleRefresh() {
    setIsRefreshing(true);
    setIsPolling(false);
    setExhausted(false);
    setRefreshKey((value) => value + 1);
  }

  if (!id) {
    return (
      <PaymentResultLayout>
        <div
          className={cn(
            panelClass,
            "mx-auto max-w-2xl p-6 text-center sm:p-10",
          )}
        >
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
            <AlertTriangle className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Payment status
          </p>
          <h1 className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-[-0.04em] text-ink">
            We couldn&apos;t find your order reference
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500">
            This confirmation link is missing an order ID. If you completed a
            payment, you can find the order in your dashboard.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/dashboard/user/orders" className={primaryButtonClass}>
              View my orders
            </Link>
            <Link href="/listings" className={secondaryButtonClass}>
              Continue shopping
            </Link>
          </div>
        </div>
      </PaymentResultLayout>
    );
  }

  if (state.status === "loading") {
    return <PaymentResultSkeleton />;
  }

  if (state.status === "error") {
    const isUnauthorized = state.statusCode === 401;
    return (
      <PaymentResultLayout>
        <div
          className={cn(
            panelClass,
            "mx-auto max-w-2xl p-6 text-center sm:p-10",
          )}
        >
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
            <AlertTriangle className="size-6" aria-hidden="true" />
          </span>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Payment status
          </p>
          <h1 className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-[-0.04em] text-ink">
            We couldn&apos;t confirm your payment status
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500">
            {state.message}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {isUnauthorized ? (
              <Link
                href={`/login?next=/payment/success?orderId=${encodeURIComponent(id)}`}
                className={primaryButtonClass}
              >
                Log in again
              </Link>
            ) : null}
            <button
              type="button"
              onClick={handleRetry}
              className={cn(isUnauthorized ? secondaryButtonClass : primaryButtonClass)}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </button>
            <Link href="/listings" className={secondaryButtonClass}>
              Continue shopping
            </Link>
          </div>
        </div>
      </PaymentResultLayout>
    );
  }

  const { order } = state;
  const paid = isOrderPaid(order);
  const needsConfirmation = orderNeedsConfirmation(order);
  const listingId =
    order.listing?._id?.trim() || order.listingId?.trim() || "";
  const retryHref = listingId
    ? `/checkout/${encodeURIComponent(listingId)}`
    : "/listings";

  if (paid) {
    return (
      <PaymentResultLayout>
        <section
          aria-labelledby="payment-success-title"
          className={cn(panelClass, "mx-auto max-w-2xl overflow-hidden")}
        >
          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-brand-50/70 px-5 pb-8 pt-10 text-center sm:px-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-52 rounded-full bg-emerald-100/70 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-20 bottom-0 size-44 rounded-full bg-brand-100/60 blur-3xl"
            />
            <span className="relative mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50">
              <CheckCircle2 className="size-8" aria-hidden="true" />
            </span>
            <p className="relative mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
              Payment successful
            </p>
            <h1
              id="payment-success-title"
              className="relative mt-2 text-balance text-2xl font-semibold leading-tight tracking-[-0.04em] text-ink sm:text-3xl"
            >
              You&apos;re all set — order confirmed.
            </h1>
            <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              We&apos;ve received your payment and shared your order with the
              seller. Track every step from your orders dashboard.
            </p>
          </div>

          <div className="px-5 pb-6 sm:px-8 sm:pb-8">
            <OrderSummaryCard order={order} />

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/dashboard/user/orders/${encodeURIComponent(order._id)}`}
                className={cn(primaryButtonClass, "h-12 flex-1 text-[15px]")}
              >
                View order
                <ArrowRight
                  className="size-4 transition group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/listings"
                className={cn(secondaryButtonClass, "h-12 flex-1 text-[15px]")}
              >
                <ShoppingBag className="size-4 text-brand-600" aria-hidden="true" />
                Continue shopping
              </Link>
            </div>

            <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-400">
              The seller has been notified and will prepare your item for
              delivery.
            </p>
          </div>
        </section>
      </PaymentResultLayout>
    );
  }

  if (needsConfirmation) {
    const showRefresh = exhausted || !isPolling;
    return (
      <PaymentResultLayout>
        <section
          aria-labelledby="payment-confirming-title"
          aria-busy="true"
          className={cn(panelClass, "mx-auto max-w-2xl overflow-hidden")}
        >
          <div className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-brand-50/40 px-5 pb-8 pt-10 text-center sm:px-10">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-100 text-brand-600 ring-8 ring-brand-50">
              <LoaderCircle
                className="size-8 animate-spin"
                aria-hidden="true"
              />
            </span>
            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-700">
              Confirming payment
            </p>
            <h1
              id="payment-confirming-title"
              className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-[-0.04em] text-ink sm:text-3xl"
            >
              Confirming your payment...
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              {exhausted
                ? "This is taking a little longer than usual. We're still waiting for the payment provider to confirm — refresh the status in a moment."
                : "We're checking with the payment provider to confirm your transaction. This usually takes just a few seconds, so please keep this page open."}
            </p>
            <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200/80">
              <Clock3 className="size-3.5 text-brand-500" aria-hidden="true" />
              Order {shortOrderId(order._id)}
            </div>
          </div>

          <div className="px-5 pb-6 sm:px-8 sm:pb-8">
            <OrderSummaryCard order={order} muted />

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              {showRefresh ? (
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className={cn(primaryButtonClass, "h-12 flex-1 text-[15px]")}
                >
                  {isRefreshing ? (
                    <>
                      <LoaderCircle
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Checking status...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="size-4" aria-hidden="true" />
                      Refresh status
                    </>
                  )}
                </button>
              ) : null}
              <Link
                href={`/dashboard/user/orders/${encodeURIComponent(order._id)}`}
                className={cn(
                  showRefresh ? secondaryButtonClass : primaryButtonClass,
                  "h-12 flex-1 text-[15px]",
                )}
              >
                View order
              </Link>
              <Link
                href="/listings"
                className={cn(secondaryButtonClass, "h-12 flex-1 text-[15px]")}
              >
                Continue shopping
              </Link>
            </div>

            <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-400">
              You don&apos;t need to pay again. Your order will update
              automatically as soon as the payment is confirmed.
            </p>
          </div>
        </section>
      </PaymentResultLayout>
    );
  }

  const isFailed = order.paymentStatus === "failed";
  const notPaidDescription =
    order.paymentStatus === "refunded"
      ? "This payment was refunded. Open your order to review the refund details and status."
      : order.paymentStatus === "cancelled"
        ? "This checkout was cancelled before payment was completed. You haven't been charged."
        : "This payment didn't go through, so you haven't been charged. Your item is still available — you can try again securely.";

  return (
    <PaymentResultLayout>
      <section
        aria-labelledby="payment-not-completed-title"
        className={cn(panelClass, "mx-auto max-w-2xl overflow-hidden")}
      >
        <div className="px-5 pb-8 pt-10 text-center sm:px-10">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-rose-100 text-rose-600 ring-8 ring-rose-50">
            <XCircle className="size-8" aria-hidden="true" />
          </span>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-700">
            Payment not completed
          </p>
          <h1
            id="payment-not-completed-title"
            className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-[-0.04em] text-ink sm:text-3xl"
          >
            {isFailed ? "Your payment didn't go through" : "This order isn't paid yet"}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
            {notPaidDescription}
          </p>
        </div>

        <div className="px-5 pb-6 sm:px-8 sm:pb-8">
          <OrderSummaryCard order={order} />
          <ResultActions
            order={order}
            retryHref={retryHref}
            showRetry={isFailed}
          />
        </div>
      </section>
    </PaymentResultLayout>
  );
}

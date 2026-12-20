"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Info,
  MapPin,
  RefreshCw,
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
import { cn, formatBDT, shortOrderId } from "@/lib/format";
import {
  getOrderDetail,
  type OrderDetail,
} from "@/lib/services/checkout";

type OutcomeVariant = "failed" | "cancelled";

type OrderLookupState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; order: OrderDetail }
  | { status: "error" };

const COPY: Record<
  OutcomeVariant,
  {
    eyebrow: string;
    title: string;
    description: string;
    icon: typeof XCircle;
    iconWrap: string;
    eyebrowTone: string;
  }
> = {
  failed: {
    eyebrow: "Payment failed",
    title: "Your payment didn't go through",
    description:
      "We couldn't complete your payment, so you haven't been charged. Your item is still available — you can try checking out again securely.",
    icon: XCircle,
    iconWrap: "bg-rose-100 text-rose-600 ring-8 ring-rose-50",
    eyebrowTone: "text-rose-700",
  },
  cancelled: {
    eyebrow: "Checkout cancelled",
    title: "Payment cancelled",
    description:
      "You cancelled the checkout before paying. You haven't been charged, and your item is still waiting if you'd like to complete the purchase.",
    icon: Ban,
    iconWrap: "bg-amber-100 text-amber-600 ring-8 ring-amber-50",
    eyebrowTone: "text-amber-700",
  },
};

function OrderSummary({ order }: { order: OrderDetail }) {
  const listing = order.listing;
  const title = listing?.title?.trim() || "Your item";

  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5",
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <ListingImage
          src={listing?.images[0] ?? ""}
          alt={title}
          className="aspect-[4/3] w-full rounded-2xl sm:size-20 sm:shrink-0"
          iconClassName="size-6"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={order.status} kind="order" />
            <StatusBadge status={order.paymentStatus} kind="payment" />
          </div>
          <h2 className="mt-2 text-base font-semibold leading-snug tracking-[-0.02em] text-ink">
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
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-base font-semibold tracking-[-0.03em] text-brand-700">
              {formatBDT(order.amount)}
            </p>
            <span className="text-[11px] font-medium text-slate-400">
              Order {shortOrderId(order._id)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

type PaymentOutcomeViewProps = {
  variant: OutcomeVariant;
  orderId: string | null;
};

/**
 * Shared failure / cancellation result screen. When an order id is present it
 * looks up the order so the retry button can take the buyer straight back to
 * the same listing's checkout.
 */
export default function PaymentOutcomeView({
  variant,
  orderId,
}: PaymentOutcomeViewProps) {
  const id = orderId?.trim() || "";
  const [lookup, setLookup] = useState<OrderLookupState>(
    id ? { status: "loading" } : { status: "idle" },
  );

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    getOrderDetail(id)
      .then((order) => {
        if (cancelled) return;
        setLookup({ status: "ready", order });
      })
      .catch(() => {
        if (cancelled) return;
        setLookup({ status: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const copy = COPY[variant];
  const Icon = copy.icon;

  if (lookup.status === "loading") {
    return <PaymentResultSkeleton />;
  }

  const order = lookup.status === "ready" ? lookup.order : null;
  const listingId =
    order?.listing?._id?.trim() || order?.listingId?.trim() || "";
  const retryHref = listingId
    ? `/checkout/${encodeURIComponent(listingId)}`
    : "/listings";

  return (
    <PaymentResultLayout>
      <section
        aria-labelledby="payment-outcome-title"
        className={cn(panelClass, "mx-auto max-w-2xl overflow-hidden")}
      >
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-brand-50/40 px-5 pb-8 pt-10 text-center sm:px-10">
          <span
            className={cn(
              "mx-auto grid size-16 place-items-center rounded-full",
              copy.iconWrap,
            )}
          >
            <Icon className="size-8" aria-hidden="true" />
          </span>
          <p
            className={cn(
              "mt-5 text-[11px] font-semibold uppercase tracking-[0.2em]",
              copy.eyebrowTone,
            )}
          >
            {copy.eyebrow}
          </p>
          <h1
            id="payment-outcome-title"
            className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-[-0.04em] text-ink sm:text-3xl"
          >
            {copy.title}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
            {copy.description}
          </p>
        </div>

        <div className="px-5 pb-6 sm:px-8 sm:pb-8">
          {order ? <OrderSummary order={order} /> : null}

          {lookup.status === "error" ? (
            <p className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200/80 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
              <Info
                className="mt-0.5 size-3.5 shrink-0 text-amber-600"
                aria-hidden="true"
              />
              We couldn&apos;t load your order details right now. You can still
              try again from the listings page — your item should still be
              available.
            </p>
          ) : null}

          <div
            className={cn(
              "flex flex-col gap-3 sm:flex-row",
              order || lookup.status === "error" ? "mt-6" : "mt-2",
            )}
          >
            <Link
              href={retryHref}
              className={cn(primaryButtonClass, "h-12 flex-1 text-[15px]")}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </Link>
            <Link
              href="/"
              className={cn(secondaryButtonClass, "h-12 flex-1 text-[15px]")}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to home
            </Link>
          </div>

          {variant === "failed" && !order && lookup.status !== "error" ? (
            <p className="mt-4 flex items-start justify-center gap-2 text-center text-[11px] leading-relaxed text-slate-400">
              <AlertTriangle
                className="mt-px size-3.5 shrink-0 text-slate-300"
                aria-hidden="true"
              />
              No money has left your account. Failed attempts are never charged.
            </p>
          ) : null}
        </div>
      </section>
    </PaymentResultLayout>
  );
}

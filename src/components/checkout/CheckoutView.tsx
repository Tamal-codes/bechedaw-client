"use client";

import {
  ArrowLeft,
  Lock,
  MapPin,
  PackageSearch,
  ShieldCheck,
  Store,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import CheckoutSkeleton from "@/components/checkout/CheckoutSkeleton";
import ShippingForm, {
  type ShippingFormValues,
} from "@/components/checkout/ShippingForm";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import { panelClass, primaryButtonClass } from "@/components/dashboard/styles";
import ListingImage from "@/components/listings/ListingImage";
import { ApiError } from "@/lib/api";
import { cn, formatBDT } from "@/lib/format";
import {
  getConditionDisplay,
  getListingSellerName,
} from "@/lib/listing-display";
import {
  getCheckoutProfile,
  getPublicListing,
  type CheckoutProfile,
  type PublicListing,
} from "@/lib/services/checkout";

type Viewer = {
  id: string;
  name: string;
  email: string;
};

type LoadState =
  | { status: "loading" }
  | {
      status: "ready";
      listing: PublicListing;
      profile: CheckoutProfile | null;
      profileError: string | null;
    }
  | { status: "error"; message: string; statusCode: number };

type CheckoutViewProps = {
  listingId: string;
  viewer: Viewer;
};

export default function CheckoutView({ listingId, viewer }: CheckoutViewProps) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([getPublicListing(listingId), getCheckoutProfile()]).then(
      ([listingResult, profileResult]) => {
        if (cancelled) return;

        if (listingResult.status === "rejected") {
          const reason = listingResult.reason;
          setState({
            status: "error",
            message:
              reason instanceof Error && reason.message
                ? reason.message
                : "We couldn't load this listing right now. Please try again.",
            statusCode: reason instanceof ApiError ? reason.status : 0,
          });
          return;
        }

        const profile =
          profileResult.status === "fulfilled" ? profileResult.value : null;
        const profileError =
          profileResult.status === "rejected"
            ? "We couldn't load your saved profile details."
            : null;

        setState({
          status: "ready",
          listing: listingResult.value,
          profile,
          profileError,
        });
      },
    );

    return () => {
      cancelled = true;
    };
  }, [listingId, reloadKey]);

  function retry() {
    setState({ status: "loading" });
    setReloadKey((value) => value + 1);
  }

  const listing = state.status === "ready" ? state.listing : null;
  const condition = listing
    ? getConditionDisplay(listing.condition)
    : null;
  const galleryImage = listing?.images[0] ?? "";

  const initialValues: ShippingFormValues = {
    fullName:
      (state.status === "ready" && state.profile?.name) ||
      viewer.name ||
      "",
    phone: (state.status === "ready" && state.profile?.phone) || "",
    address: (state.status === "ready" && state.profile?.address) || "",
    city: "",
    notes: "",
  };

  return (
    <section className="relative isolate overflow-hidden bg-mist pb-20 pt-8 sm:pb-24 sm:pt-10 lg:pb-28 lg:pt-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-40 -z-10 size-[34rem] rounded-full bg-brand-200/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-36 top-72 -z-10 size-[30rem] rounded-full bg-brand-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_78%)]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/listings/${encodeURIComponent(listingId)}`}
            className="inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-slate-500 transition hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to listing
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-white/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700 shadow-sm backdrop-blur">
            <Lock className="size-3" aria-hidden="true" />
            Secure checkout
          </span>
        </div>

        <header className="mt-5 max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-700">
            Checkout
          </p>
          <h1 className="mt-2 text-balance text-3xl font-semibold leading-[1.05] tracking-[-0.04em] text-ink sm:text-4xl">
            Complete your order.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
            Review your item, add your delivery details and continue to
            Stripe to pay securely. You&apos;ll only be charged once payment is
            completed.
          </p>
        </header>

        <div className="mt-8">
          {state.status === "loading" ? (
            <CheckoutSkeleton />
          ) : state.status === "error" ? (
            state.statusCode === 404 || state.statusCode === 400 ? (
              <div
                className={cn(
                  panelClass,
                  "mx-auto max-w-2xl p-4 sm:p-6",
                )}
              >
                <EmptyState
                  icon={PackageSearch}
                  title={
                    state.statusCode === 404
                      ? "Listing not found"
                      : "Listing unavailable"
                  }
                  description={
                    state.statusCode === 404
                      ? "This listing may have been sold, removed, or the link might be incorrect."
                      : state.message ||
                        "This listing link doesn't look right. It may have been removed."
                  }
                  action={
                    <Link href="/listings" className={primaryButtonClass}>
                      Browse listings
                    </Link>
                  }
                />
              </div>
            ) : (
              <ErrorState
                className="mx-auto max-w-2xl"
                title="We couldn't load this listing"
                message={state.message}
                onRetry={retry}
              />
            )
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
              <div className="space-y-4 lg:sticky lg:top-24">
                <section
                  aria-labelledby="checkout-summary-title"
                  className={cn(panelClass, "overflow-hidden")}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-50">
                    <ListingImage
                      src={galleryImage}
                      alt={state.listing.title}
                      className="size-full"
                      iconClassName="size-10"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-brand-950/40 via-brand-950/10 to-transparent"
                    />
                    {state.listing.categoryName ? (
                      <span className="absolute left-3 top-3 max-w-[70%] truncate rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100 backdrop-blur">
                        {state.listing.categoryName}
                      </span>
                    ) : null}
                    {condition ? (
                      <span
                        className={cn(
                          "absolute bottom-3 left-3 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none shadow-sm",
                          condition.className,
                        )}
                      >
                        {condition.label}
                      </span>
                    ) : null}
                  </div>

                  <div className="p-5 sm:p-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700">
                      Order summary
                    </p>
                    <h2
                      id="checkout-summary-title"
                      className="mt-2 text-xl font-semibold leading-snug tracking-[-0.03em] text-ink"
                    >
                      {state.listing.title}
                    </h2>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin
                          className="size-3.5 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                        {state.listing.location || "Location not specified"}
                      </span>
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <Store
                          className="size-3.5 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                        Sold by{" "}
                        <span className="truncate font-semibold text-slate-700">
                          {getListingSellerName(state.listing)}
                        </span>
                      </span>
                    </div>

                    <div className="mt-5 border-t border-slate-100 pt-5">
                      <div className="flex items-end justify-between gap-4">
                        <div>
                          <p className="text-xs text-slate-500">Item price</p>
                          <p className="mt-1 text-3xl font-semibold tracking-[-0.04em] text-ink">
                            {formatBDT(state.listing.price)}
                          </p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                          Quantity 1
                        </span>
                      </div>

                      <div className="mt-4 rounded-2xl bg-brand-50/70 p-4 ring-1 ring-brand-100/80">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-semibold text-ink">
                            Total due
                          </span>
                          <span className="text-lg font-semibold tracking-[-0.03em] text-brand-800">
                            {formatBDT(state.listing.price)}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                          The final amount is confirmed from this listing on the
                          server — never from your browser.
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4 text-xs leading-relaxed text-slate-600 shadow-sm backdrop-blur">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                  </span>
                  <p>
                    <span className="font-semibold text-ink">
                      Protected by Stripe.
                    </span>{" "}
                    Payments are processed securely by Stripe and the amount is
                    charged in USD at the platform rate.
                  </p>
                </div>
              </div>

              <ShippingForm
                key={listingId}
                listingId={listingId}
                initialValues={initialValues}
                profileError={state.profileError}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

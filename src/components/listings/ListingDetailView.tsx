"use client";

import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Eye,
  Info,
  LoaderCircle,
  MapPin,
  PackageSearch,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import ListingDetailSkeleton from "@/components/listings/ListingDetailSkeleton";
import ListingImage from "@/components/listings/ListingImage";
import WishlistHeartButton from "@/components/listings/WishlistHeartButton";
import { ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn, formatBDT, formatDate } from "@/lib/format";
import {
  getConditionDisplay,
  getListingSellerName,
} from "@/lib/listing-display";
import { getPublicListing, type PublicListing } from "@/lib/services/checkout";

type LoadState =
  | { status: "loading" }
  | { status: "ready"; listing: PublicListing }
  | { status: "error"; message: string; statusCode: number };

type ListingDetailViewProps = {
  listingId: string;
};

export default function ListingDetailView({ listingId }: ListingDetailViewProps) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const [activeImage, setActiveImage] = useState(0);

  const { data: session, isPending: sessionPending } = useSession();
  const sessionUser = session?.user as { id?: string | null } | undefined;
  const viewerId =
    typeof sessionUser?.id === "string" ? sessionUser.id.trim() : "";

  useEffect(() => {
    let cancelled = false;

    getPublicListing(listingId)
      .then((listing) => {
        if (cancelled) return;
        setState({ status: "ready", listing });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          status: "error",
          message:
            error instanceof Error && error.message
              ? error.message
              : "We couldn't load this listing right now. Please try again.",
          statusCode: error instanceof ApiError ? error.status : 0,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [listingId, reloadKey]);

  function retry() {
    setState({ status: "loading" });
    setActiveImage(0);
    setReloadKey((value) => value + 1);
  }

  const listing = state.status === "ready" ? state.listing : null;
  const condition = listing ? getConditionDisplay(listing.condition) : null;
  const images = listing?.images ?? [];
  const safeActiveImage =
    images.length > 0 ? Math.min(activeImage, images.length - 1) : 0;
  const mainImage = images[safeActiveImage] ?? "";
  const sellerName = listing ? getListingSellerName(listing) : "";
  const sellerPersonalName =
    listing?.sellerName?.trim() &&
    listing.sellerName.trim() !== sellerName
      ? listing.sellerName.trim()
      : "";
  const listingKey = listing?._id?.trim() || listingId;
  const isOwner =
    Boolean(viewerId) &&
    Boolean(listing?.sellerId) &&
    viewerId === listing?.sellerId?.trim();
  const checkoutHref = `/checkout/${encodeURIComponent(listingKey)}`;
  const buyHref = viewerId
    ? checkoutHref
    : `/login?next=${encodeURIComponent(checkoutHref)}`;
  const postedDate = listing?.createdAt ? formatDate(listing.createdAt) : "—";
  const viewsLabel = listing
    ? `${listing.views.toLocaleString("en-US")} ${
        listing.views === 1 ? "view" : "views"
      }`
    : "";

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
            href="/listings"
            className="inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-slate-500 transition hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
          >
            <ArrowRight
              className="size-3.5 rotate-180"
              aria-hidden="true"
            />
            Back to listings
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-100 bg-white/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-700 shadow-sm backdrop-blur">
            <Tag className="size-3" aria-hidden="true" />
            Marketplace listing
          </span>
        </div>

        <div className="mt-6">
          {state.status === "loading" ? (
            <ListingDetailSkeleton />
          ) : state.status === "error" ? (
            state.statusCode === 404 || state.statusCode === 400 ? (
              <div className={cn(panelClass, "mx-auto max-w-2xl p-4 sm:p-6")}>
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
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
              {/* Gallery */}
              <div className="space-y-4 lg:sticky lg:top-24">
                <div
                  className={cn(
                    panelClass,
                    "overflow-hidden p-3 sm:p-4",
                  )}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-brand-50">
                    <ListingImage
                      key={mainImage || "no-image"}
                      src={mainImage}
                      alt={state.listing.title}
                      className="size-full"
                      iconClassName="size-10"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-950/45 via-brand-950/10 to-transparent"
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

                  {images.length > 1 ? (
                    <ul
                      aria-label="Listing images"
                      className="mt-3 flex gap-2 overflow-x-auto pb-1"
                    >
                      {images.map((image, index) => (
                        <li key={`${image}-${index}`} className="shrink-0">
                          <button
                            type="button"
                            onClick={() => setActiveImage(index)}
                            aria-label={`Show image ${index + 1} of ${images.length}`}
                            aria-pressed={safeActiveImage === index}
                            className={cn(
                              "block size-16 overflow-hidden rounded-xl ring-2 ring-offset-2 transition focus-visible:outline-none focus-visible:ring-brand-400 sm:size-20",
                              safeActiveImage === index
                                ? "ring-brand-500"
                                : "ring-transparent hover:ring-brand-200",
                            )}
                          >
                            <ListingImage
                              src={image}
                              alt={`${state.listing.title} — image ${index + 1}`}
                              className="size-full"
                              iconClassName="size-5"
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white/85 p-4 text-xs leading-relaxed text-slate-600 shadow-sm backdrop-blur">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                  </span>
                  <p>
                    <span className="font-semibold text-ink">
                      Protected by Stripe.
                    </span>{" "}
                    Payments are processed securely by Stripe and charged in USD
                    at the platform rate. Bechedaw never stores your card
                    details.
                  </p>
                </div>
              </div>

              {/* Details */}
              <div className={cn(panelClass, "p-5 sm:p-7")}>
                <div className="flex flex-wrap items-center gap-2">
                  {condition ? (
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
                        condition.className,
                      )}
                    >
                      {condition.label}
                    </span>
                  ) : null}
                  {state.listing.categoryName ? (
                    <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold leading-none text-brand-700 ring-1 ring-brand-100">
                      {state.listing.categoryName}
                    </span>
                  ) : null}
                  {state.listing.isFeatured ? (
                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold leading-none text-amber-800 ring-1 ring-amber-200/80">
                      Featured
                    </span>
                  ) : null}
                </div>

                <h1 className="mt-4 text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.04em] text-ink sm:text-4xl">
                  {state.listing.title}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin
                      className="size-3.5 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    {state.listing.location || "Location not specified"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Eye
                      className="size-3.5 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    {viewsLabel}
                  </span>
                  {postedDate !== "—" ? (
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays
                        className="size-3.5 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      Posted {postedDate}
                    </span>
                  ) : null}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-3xl font-semibold tracking-[-0.04em] text-brand-700 sm:text-4xl">
                    {formatBDT(state.listing.price)}
                  </p>
                  <WishlistHeartButton
                    listingId={listingKey}
                    listingTitle={state.listing.title}
                    listingSnapshot={{
                      title: state.listing.title,
                      description: state.listing.description ?? undefined,
                      images,
                      image: mainImage,
                      price: state.listing.price,
                      condition: state.listing.condition ?? undefined,
                      location: state.listing.location ?? undefined,
                      categoryName: state.listing.categoryName ?? undefined,
                    }}
                    variant="inline"
                  />
                </div>

                <div className="mt-6 border-t border-slate-100 pt-5">
                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                    Description
                  </h2>
                  <p className="mt-2.5 whitespace-pre-line break-words text-sm leading-relaxed text-slate-600">
                    {state.listing.description?.trim() ||
                      "The seller hasn't added a description for this listing."}
                  </p>
                </div>

                <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-brand-100"
                    >
                      <Store className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                        Sold by
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-ink">
                        {sellerName}
                      </p>
                      {sellerPersonalName ? (
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {sellerPersonalName}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  {sessionPending ? (
                    <button
                      type="button"
                      disabled
                      aria-busy="true"
                      className={cn(
                        primaryButtonClass,
                        "h-12 w-full text-[15px]",
                      )}
                    >
                      <LoaderCircle
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                      Checking availability...
                    </button>
                  ) : isOwner ? (
                    <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                      <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                        <Info
                          className="mt-0.5 size-3.5 shrink-0 text-brand-600"
                          aria-hidden="true"
                        />
                        <span>
                          <span className="font-semibold text-ink">
                            This is your listing.
                          </span>{" "}
                          Buyers will see the Buy Now button here — you can&apos;t
                          purchase your own item.
                        </span>
                      </p>
                      <Link
                        href={`/dashboard/seller/listings/${encodeURIComponent(listingKey)}/edit`}
                        className={cn(secondaryButtonClass, "mt-3 w-full")}
                      >
                        Manage listing
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </Link>
                    </div>
                  ) : (
                    <Link
                      href={buyHref}
                      className={cn(
                        primaryButtonClass,
                        "h-12 w-full text-[15px]",
                      )}
                    >
                      <ShoppingBag className="size-4" aria-hidden="true" />
                      Buy Now
                      <ArrowRight
                        className="size-4 transition group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  )}

                  <p className="mt-3.5 text-center text-[11px] leading-relaxed text-slate-400">
                    {viewerId
                      ? "You'll confirm your delivery details on the secure checkout page before paying."
                      : "You'll be asked to log in or create an account before completing checkout."}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

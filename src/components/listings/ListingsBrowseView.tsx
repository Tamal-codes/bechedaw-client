"use client";

import {
  PackageSearch,
  RefreshCw,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import ListingCard from "@/components/listings/ListingCard";
import ListingCardSkeleton from "@/components/listings/ListingCardSkeleton";
import { cn } from "@/lib/format";
import {
  searchPublicListings,
  type PublicListing,
} from "@/lib/services/checkout";

const SKELETON_COUNT = 8;
const GRID_CLASS =
  "grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

type BrowseState =
  | { status: "loading" }
  | { status: "ready"; listings: PublicListing[] }
  | { status: "error"; message: string };

type ListingsBrowseViewProps = {
  query: string;
};

export default function ListingsBrowseView({ query }: ListingsBrowseViewProps) {
  const router = useRouter();
  const [state, setState] = useState<BrowseState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    searchPublicListings(query)
      .then((listings) => {
        if (cancelled) return;
        setState({ status: "ready", listings });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          status: "error",
          message:
            error instanceof Error && error.message
              ? error.message
              : "We couldn't load listings right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [query, reloadKey]);

  function handleRetry() {
    setState({ status: "loading" });
    setReloadKey((value) => value + 1);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const value = String(formData.get("q") ?? "").trim();

    router.push(
      value ? `/listings?q=${encodeURIComponent(value)}` : "/listings",
    );
  }

  const isLoading = state.status === "loading";
  const resultCount = state.status === "ready" ? state.listings.length : 0;

  let summaryLabel = "Browse all listings";
  if (isLoading) {
    summaryLabel = query ? `Searching for “${query}”…` : "Loading listings…";
  } else if (state.status === "ready") {
    if (query) {
      summaryLabel = `${resultCount} ${
        resultCount === 1 ? "result" : "results"
      } for “${query}”`;
    } else {
      summaryLabel = `All listings (${resultCount})`;
    }
  } else {
    summaryLabel = query ? `Results for “${query}”` : "Browse all listings";
  }

  return (
    <section
      aria-labelledby="browse-listings-title"
      className="relative isolate overflow-hidden bg-mist pb-20 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-40 -z-10 size-[34rem] rounded-full bg-brand-200/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-36 top-80 -z-10 size-[30rem] rounded-full bg-brand-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_72%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 shadow-sm backdrop-blur">
            <ShoppingBag className="size-3.5" aria-hidden="true" />
            Marketplace
          </span>
          <h1
            id="browse-listings-title"
            className="mt-5 text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-ink sm:text-4xl lg:text-[2.75rem]"
          >
            {query ? (
              <>
                Results for{" "}
                <span className="text-brand-700">“{query}”</span>
              </>
            ) : (
              "Find something worth keeping."
            )}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {query
              ? "Browse matching items from sellers across Bechedaw. Refine your search or explore everything on the marketplace."
              : "Discover pre-loved electronics, furniture, fashion and more from sellers across Bangladesh — all in one place."}
          </p>
        </header>

        <div className="mt-8 max-w-3xl">
          <form
            key={query}
            action="/listings"
            method="get"
            role="search"
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 rounded-3xl border border-slate-200/80 bg-white p-2 shadow-[0_18px_50px_-36px_rgba(11,23,69,0.35)] sm:flex-row sm:items-center sm:rounded-full"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5 px-3.5">
              <Search
                className="size-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search by title, brand or description…"
                aria-label="Search listings"
                className="h-10 w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
              />
              {query ? (
                <Link
                  href="/listings"
                  aria-label="Clear search"
                  className="grid size-8 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                >
                  <X className="size-4" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
            <button
              type="submit"
              className={cn(primaryButtonClass, "h-11 shrink-0 px-6")}
            >
              <Search className="size-4" aria-hidden="true" />
              Search
            </button>
          </form>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink" aria-live="polite">
            {summaryLabel}
          </p>
          {query ? (
            <Link
              href="/listings"
              className="inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-brand-700 transition hover:text-brand-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              <X className="size-3.5" aria-hidden="true" />
              Clear search
            </Link>
          ) : null}
        </div>

        <div className="mt-5">
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
              aria-label="Loading listings"
            >
              <span className="sr-only">Loading listings…</span>
              <div aria-hidden="true" className={GRID_CLASS}>
                {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                  <ListingCardSkeleton key={index} />
                ))}
              </div>
            </div>
          ) : state.status === "error" ? (
            <div className={cn(panelClass, "px-4 py-6 sm:px-6")}>
              <ErrorState
                title="We couldn't load listings"
                message={state.message}
                onRetry={handleRetry}
                className="border-0 shadow-none"
              />
            </div>
          ) : state.listings.length === 0 ? (
            query ? (
              <EmptyState
                icon={PackageSearch}
                title={`No listings match “${query}”`}
                description="Try a different keyword, check the spelling, or browse everything currently available on Bechedaw."
                action={
                  <Link
                    href="/listings"
                    className={secondaryButtonClass}
                  >
                    <RefreshCw className="size-4" aria-hidden="true" />
                    Clear search
                  </Link>
                }
              />
            ) : (
              <EmptyState
                icon={Tag}
                title="No listings available yet"
                description="New items are added all the time. Have something to sell? List your first item and reach buyers across Bangladesh."
                action={
                  <Link
                    href="/register?role=seller"
                    className={primaryButtonClass}
                  >
                    <Sparkles className="size-4" aria-hidden="true" />
                    Start selling
                  </Link>
                }
              />
            )
          ) : (
            <ul className={GRID_CLASS}>
              {state.listings.map((listing, index) => (
                <li
                  key={listing._id || `${listing.title}-${index}`}
                  className="h-full"
                >
                  <ListingCard listing={listing} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

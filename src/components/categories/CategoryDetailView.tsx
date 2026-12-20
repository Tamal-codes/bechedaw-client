"use client";

import {
  ChevronRight,
  ShoppingBag,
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
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import ListingCardSkeleton from "@/components/listings/ListingCardSkeleton";
import ListingImage from "@/components/listings/ListingImage";
import ListingsBrowser from "@/components/listings/ListingsBrowser";
import { cn } from "@/lib/format";
import {
  getPublicCategory,
  type PublicCategory,
} from "@/lib/services/public";

type CategoryState =
  | { status: "loading" }
  | { status: "ready"; category: PublicCategory }
  | { status: "not-found" }
  | { status: "error"; message: string };

type CategoryDetailViewProps = {
  categoryId: string;
};

const SECTION_CLASS =
  "relative isolate overflow-hidden bg-mist pb-20 pt-8 sm:pb-24 sm:pt-10 lg:pb-28 lg:pt-12";

function CategoryDetailSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Loading category"
    >
      <span className="sr-only">Loading category…</span>
      <div aria-hidden="true">
        <Skeleton className="h-4 w-48" />

        <div className={cn(panelClass, "mt-6 overflow-hidden")}>
          <div className="grid md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
            <Skeleton className="h-56 w-full rounded-none md:h-full md:min-h-64" />
            <div className="space-y-4 p-6 sm:p-8 lg:p-10">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-10 w-3/4 rounded-xl" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex gap-2 pt-1">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-8 w-28" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <Skeleton className="hidden h-[28rem] w-full rounded-3xl lg:block" />
          <div>
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-10 w-44 rounded-full" />
            </div>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <ListingCardSkeleton key={index} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CategoryDetailView({
  categoryId,
}: CategoryDetailViewProps) {
  const [state, setState] = useState<CategoryState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getPublicCategory(categoryId)
      .then((category) => {
        if (cancelled) return;
        setState(
          category
            ? { status: "ready", category }
            : { status: "not-found" },
        );
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          status: "error",
          message:
            error instanceof Error && error.message
              ? error.message
              : "We couldn't load this category right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [categoryId, reloadKey]);

  function handleRetry() {
    setState({ status: "loading" });
    setReloadKey((value) => value + 1);
  }

  const category = state.status === "ready" ? state.category : null;

  return (
    <section
      aria-labelledby={category ? "category-title" : undefined}
      className={SECTION_CLASS}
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
        {state.status === "loading" ? (
          <CategoryDetailSkeleton />
        ) : state.status === "not-found" ? (
          <div className="mx-auto max-w-3xl">
            <EmptyState
              icon={Tag}
              title="Category not found"
              description="We couldn't find that category. It may have been removed, or the link might be incorrect. Browse all categories to find what you're looking for."
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Link
                    href="/categories"
                    className={primaryButtonClass}
                  >
                    Browse all categories
                  </Link>
                  <Link
                    href="/listings"
                    className={secondaryButtonClass}
                  >
                    Browse listings
                  </Link>
                </div>
              }
              className={cn(panelClass, "bg-white/90 px-6 py-14")}
            />
          </div>
        ) : state.status === "error" ? (
          <div className="mx-auto max-w-3xl">
            <ErrorState
              title="We couldn't load this category"
              message={state.message}
              onRetry={handleRetry}
              retryLabel="Retry"
              className="bg-white/90"
            />
          </div>
        ) : (
          <>
            <nav
              aria-label="Breadcrumb"
              className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-500"
            >
              <Link
                href="/categories"
                className="shrink-0 transition hover:text-brand-700"
              >
                Categories
              </Link>
              <ChevronRight
                className="size-3.5 shrink-0 text-slate-300"
                aria-hidden="true"
              />
              <span className="truncate text-slate-700">
                {state.category.name}
              </span>
            </nav>

            <header
              className={cn(
                panelClass,
                "mt-6 overflow-hidden rounded-[2rem]",
              )}
            >
              <div className="grid md:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
                <ListingImage
                  src={state.category.image}
                  alt={state.category.name}
                  className="aspect-[16/10] w-full md:aspect-auto md:h-full md:min-h-64"
                  iconClassName="size-10"
                />

                <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand-200/80 bg-brand-50/70 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700">
                    <Tag className="size-3.5" aria-hidden="true" />
                    Category
                  </span>
                  <h1
                    id="category-title"
                    className="mt-4 text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-ink sm:text-4xl"
                  >
                    {state.category.name}
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                    {state.category.description ||
                      "Explore pre-loved finds in this category from sellers across Bechedaw."}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-brand-600/20">
                      <ShoppingBag className="size-3.5" aria-hidden="true" />
                      {state.category.listingCount.toLocaleString("en-US")}{" "}
                      {state.category.listingCount === 1
                        ? "listing"
                        : "listings"}
                    </span>
                    <Link
                      href="/categories"
                      className={cn(
                        secondaryButtonClass,
                        "h-9 px-4 text-xs",
                      )}
                    >
                      All categories
                    </Link>
                  </div>
                </div>
              </div>
            </header>

            <div className="mt-10">
              <ListingsBrowser lockedCategoryId={state.category._id} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}

"use client";

import { RefreshCw, Sparkles, Tag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import { panelClass, primaryButtonClass } from "@/components/dashboard/styles";
import CategoryCard, {
  CategoryCardSkeleton,
} from "@/components/categories/CategoryCard";
import { cn } from "@/lib/format";
import {
  getPublicCategories,
  type PublicCategory,
} from "@/lib/services/public";

const SKELETON_COUNT = 8;
const GRID_CLASS =
  "grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

type CategoriesState =
  | { status: "loading" }
  | { status: "ready"; categories: PublicCategory[] }
  | { status: "error"; message: string };

export default function CategoriesView() {
  const [state, setState] = useState<CategoriesState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getPublicCategories()
      .then((categories) => {
        if (cancelled) return;
        setState({ status: "ready", categories });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          status: "error",
          message:
            error instanceof Error && error.message
              ? error.message
              : "We couldn't load categories right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  function handleRetry() {
    setState({ status: "loading" });
    setReloadKey((value) => value + 1);
  }

  return (
    <section
      aria-labelledby="categories-title"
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
            <Sparkles className="size-3.5" aria-hidden="true" />
            Explore categories
          </span>
          <h1
            id="categories-title"
            className="mt-5 text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-ink sm:text-4xl lg:text-[2.75rem]"
          >
            Browse by category.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            From electronics and furniture to fashion and books — find the
            category that matches what you&apos;re looking for.
          </p>
        </header>

        <div className="mt-10 lg:mt-12">
          {state.status === "loading" ? (
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
              aria-label="Loading categories"
            >
              <span className="sr-only">Loading categories…</span>
              <div aria-hidden="true" className={GRID_CLASS}>
                {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                  <CategoryCardSkeleton key={index} />
                ))}
              </div>
            </div>
          ) : state.status === "error" ? (
            <ErrorState
              title="We couldn't load categories"
              message={state.message}
              onRetry={handleRetry}
              retryLabel="Retry"
              className={cn(panelClass, "border-slate-200/80")}
            />
          ) : state.categories.length === 0 ? (
            <EmptyState
              icon={Tag}
              title="No categories yet"
              description="Categories will appear here as soon as they are added. In the meantime, browse all listings on Bechedaw."
              action={
                <Link href="/listings" className={primaryButtonClass}>
                  Browse listings
                </Link>
              }
              className={cn(panelClass, "border-dashed bg-white/80")}
            />
          ) : (
            <ul className={GRID_CLASS}>
              {state.categories.map((category) => (
                <li key={category._id} className="h-full">
                  <CategoryCard category={category} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {state.status === "ready" && state.categories.length > 0 ? (
          <div className="mt-8 flex justify-center">
            <Link
              href="/listings"
              className="inline-flex items-center gap-1.5 rounded-full text-sm font-semibold text-brand-700 transition hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Browse all listings
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

"use client";

import { AlertTriangle, ArrowRight, RefreshCw, Tag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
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
  "grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4";

type CategoriesState =
  | { status: "loading" }
  | { status: "ready"; categories: PublicCategory[] }
  | { status: "error"; message: string };

export default function PopularCategories() {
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

  const categories =
    state.status === "ready" ? state.categories.slice(0, 8) : [];

  return (
    <section
      aria-labelledby="popular-categories-title"
      className="relative isolate overflow-hidden bg-gradient-to-b from-white to-brand-50/40 pb-14 pt-6 sm:pb-16 sm:pt-8 lg:pb-20 lg:pt-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-10 -z-10 size-80 rounded-full bg-brand-100/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-0 -z-10 size-72 rounded-full bg-brand-50 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 shadow-sm backdrop-blur">
              <Tag className="size-3.5" aria-hidden="true" />
              Shop by category
            </span>
            <h2
              id="popular-categories-title"
              className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
            >
              Popular categories
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
              Jump straight into the category you have in mind and discover
              pre-loved finds from sellers across Bangladesh.
            </p>
          </div>

          <Link
            href="/categories"
            className={cn(secondaryButtonClass, "group w-fit shrink-0")}
          >
            All categories
            <ArrowRight
              className="size-4 transition group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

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
            <div
              role="alert"
              className="flex flex-col items-center justify-center rounded-2xl border border-rose-100 bg-white px-6 py-12 text-center shadow-[0_18px_50px_-36px_rgba(11,23,69,0.35)]"
            >
              <span className="grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
                <AlertTriangle className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-[-0.02em] text-ink">
                We couldn&apos;t load categories
              </h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
                {state.message}
              </p>
              <button
                type="button"
                onClick={handleRetry}
                className={cn(primaryButtonClass, "mt-5")}
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Retry
              </button>
            </div>
          ) : categories.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/80 px-6 py-12 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-slate-200/80">
                <Tag className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-[-0.02em] text-ink">
                No categories yet
              </h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
                Categories will appear here as soon as they are added. In the
                meantime, browse all listings on Bechedaw.
              </p>
              <Link href="/listings" className={cn(primaryButtonClass, "mt-5")}>
                Browse listings
              </Link>
            </div>
          ) : (
            <ul className={GRID_CLASS}>
              {categories.map((category) => (
                <li key={category._id} className="h-full">
                  <CategoryCard category={category} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

"use client";

import { motion, type Variants } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  Sparkles,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import ListingCard from "@/components/listings/ListingCard";
import ListingCardSkeleton from "@/components/listings/ListingCardSkeleton";
import { cn } from "@/lib/format";
import { getFeaturedListings } from "@/lib/services/public";
import type { Listing } from "@/types/listing";

const SKELETON_COUNT = 8;
const GRID_CLASS =
  "grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4";

const GRID_VARIANTS: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07, delayChildren: 0.04 },
  },
};

const CARD_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

type FeaturedState =
  | { status: "loading" }
  | { status: "ready"; listings: Listing[] }
  | { status: "error"; message: string };

export default function FeaturedListings() {
  const [state, setState] = useState<FeaturedState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getFeaturedListings(8)
      .then((listings) => {
        if (cancelled) return;
        setState({
          status: "ready",
          listings: Array.isArray(listings) ? listings : [],
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          status: "error",
          message:
            error instanceof Error && error.message
              ? error.message
              : "We couldn't load featured listings right now. Please try again.",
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

  const isLoading = state.status === "loading";

  return (
    <section
      aria-labelledby="featured-listings-title"
      aria-busy={isLoading}
      className="relative isolate overflow-hidden bg-white pb-14 pt-12 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16"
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
              <Sparkles className="size-3.5" aria-hidden="true" />
              Handpicked finds
            </span>
            <h2
              id="featured-listings-title"
              className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
            >
              Featured finds
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
              A curated selection of pre-loved pieces from verified sellers —
              fresh picks worth a closer look.
            </p>
          </div>

          <Link
            href="/listings"
            className={cn(secondaryButtonClass, "group w-fit shrink-0")}
          >
            View all
            <ArrowRight
              className="size-4 transition group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-10 lg:mt-12">
          {isLoading ? (
            <div role="status" aria-live="polite">
              <span className="sr-only">Loading featured listings…</span>
              <div aria-hidden="true" className={GRID_CLASS}>
                {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                  <ListingCardSkeleton key={index} />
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
                We couldn&apos;t load featured listings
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
                Try again
              </button>
            </div>
          ) : state.listings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
              <span className="grid size-14 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-slate-200/80">
                <Tag className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-[-0.02em] text-ink">
                No featured listings yet
              </h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
                Be the first to showcase something special. List your item and
                it could be featured here next.
              </p>
              <Link
                href="/register?role=seller"
                className={cn(primaryButtonClass, "mt-5")}
              >
                Start selling
                <ArrowUpRight
                  className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          ) : (
            <motion.ul
              variants={GRID_VARIANTS}
              initial="hidden"
              animate="show"
              className={GRID_CLASS}
            >
              {state.listings.map((listing, index) => (
                <motion.li
                  key={listing._id || `${listing.title}-${index}`}
                  variants={CARD_VARIANTS}
                  className="h-full"
                >
                  <ListingCard listing={listing} />
                </motion.li>
              ))}
            </motion.ul>
          )}
        </div>
      </div>
    </section>
  );
}

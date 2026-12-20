"use client";

import {
  ArrowRight,
  MessageSquareText,
  Star,
  Store,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import ListingThumb from "@/components/dashboard/ListingThumb";
import PageHeader from "@/components/dashboard/PageHeader";
import RatingStars from "@/components/dashboard/RatingStars";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { cn, formatDate } from "@/lib/format";
import { getMyReviews } from "@/lib/services/user";
import type { UserReview } from "@/lib/types/user";

function ReviewsSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading your reviews"
      className={cn(panelClass, "overflow-hidden")}
    >
      <span className="sr-only">Loading your reviews…</span>
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="space-y-2">
          <Skeleton className="h-4 w-32 rounded-md" />
          <Skeleton className="h-3 w-44" />
        </div>
        <Skeleton className="h-4 w-24" />
      </div>
      <div className="divide-y divide-slate-100">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="grid gap-4 p-5 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] sm:gap-6 sm:p-6"
          >
            <div className="flex items-start gap-3">
              <Skeleton className="size-14 shrink-0 rounded-2xl" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-4 w-4/5 rounded-md" />
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-11/12" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type ReviewsResult = {
  key: string;
  reviews: UserReview[];
};

export default function UserReviewsView() {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `reviews-${reloadKey}`;
  const [result, setResult] = useState<ReviewsResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  useEffect(() => {
    let cancelled = false;

    getMyReviews()
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          reviews: response.data,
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
              : "We couldn't load your reviews right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const reviews = current?.reviews ?? [];
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

  function retry() {
    setError(null);
    setReloadKey((value) => value + 1);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Your feedback"
        title="My Reviews"
        description="Honest feedback from your delivered orders. Reviews help neighbours buy with confidence — and help good sellers stand out."
        action={
          <Link href="/dashboard/user/orders" className={secondaryButtonClass}>
            View my orders
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load your reviews"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          {loading ? (
            <ReviewsSkeleton />
          ) : reviews.length === 0 ? (
            <section className={cn(panelClass, "p-4 sm:p-6")}>
              <EmptyState
                icon={Star}
                title="No reviews yet"
                description="Reviews can only be left for delivered orders. Once your order arrives, open it from My Orders and share how it went — it takes less than a minute and helps other buyers shop safely."
                action={
                  <Link
                    href="/dashboard/user/orders"
                    className={primaryButtonClass}
                  >
                    Go to my orders
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                }
              />
            </section>
          ) : (
            <section className={cn(panelClass, "overflow-hidden")}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6 sm:py-5">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold tracking-[-0.02em] text-ink">
                    Your reviews
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {reviews.length}{" "}
                    {reviews.length === 1 ? "review" : "reviews"} submitted
                    across your delivered orders.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 rounded-full bg-brand-50/80 px-3.5 py-2 ring-1 ring-brand-100/70">
                  <RatingStars
                    rating={Math.round(averageRating)}
                    size="sm"
                  />
                  <span className="text-xs font-semibold text-brand-800">
                    {averageRating.toFixed(1)} / 5 average
                  </span>
                </div>
              </div>

              <ul className="divide-y divide-slate-100">
                {reviews.map((review) => (
                  <li
                    key={review.id}
                    className="grid gap-4 p-5 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] sm:gap-6 sm:p-6"
                  >
                    <div className="flex items-start gap-3">
                      <ListingThumb
                        image={review.listing.image}
                        title={review.listing.title}
                        className="size-14 rounded-2xl"
                      />
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-sm font-semibold leading-snug tracking-[-0.01em] text-ink">
                          {review.listing.title}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                          <Store
                            className="size-3.5 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                          <span className="truncate">
                            Sold by{" "}
                            {review.sellerName ||
                              review.listing.sellerName ||
                              "Bechedaw seller"}
                          </span>
                        </p>
                        {review.listing.category ? (
                          <p className="mt-0.5 text-xs text-slate-400">
                            {review.listing.category}
                          </p>
                        ) : null}
                        {review.orderId ? (
                          <Link
                            href={`/dashboard/user/orders/${review.orderId}`}
                            className="mt-2 inline-flex items-center gap-1 rounded-sm text-xs font-semibold text-brand-700 underline-offset-2 transition hover:text-brand-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                          >
                            View order
                            <ArrowRight
                              className="size-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        ) : null}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <RatingStars
                          rating={review.rating}
                          size="md"
                          showValue
                        />
                        <span
                          aria-hidden="true"
                          className="hidden size-1 rounded-full bg-slate-300 sm:block"
                        />
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                          <MessageSquareText
                            className="size-3.5"
                            aria-hidden="true"
                          />
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        &ldquo;{review.comment}&rdquo;
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}

"use client";

import {
  MessageSquareText,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import ListingThumb from "@/components/dashboard/ListingThumb";
import PageHeader from "@/components/dashboard/PageHeader";
import Pagination from "@/components/dashboard/Pagination";
import RatingStars from "@/components/dashboard/RatingStars";
import SearchFilterBar, {
  type SearchFilterSelect,
} from "@/components/dashboard/SearchFilterBar";
import UserAvatar from "@/components/dashboard/UserAvatar";
import {
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import { cn, formatDate } from "@/lib/format";
import {
  deleteAdminReview,
  getAdminReviews,
} from "@/lib/services/admin";
import type {
  AdminReview,
  PaginatedAdminReviews,
} from "@/lib/types/admin";

const PAGE_SIZE = 10;

const DANGER_SUBTLE_BUTTON_CLASS =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:pointer-events-none disabled:opacity-60";

type RatingFilter = "all" | "1" | "2" | "3" | "4" | "5";

const RATING_OPTIONS: Array<{ label: string; value: RatingFilter }> = [
  { label: "All ratings", value: "all" },
  { label: "5 stars", value: "5" },
  { label: "4 stars", value: "4" },
  { label: "3 stars", value: "3" },
  { label: "2 stars", value: "2" },
  { label: "1 star", value: "1" },
];

type ReviewsResult = {
  key: string;
  data: PaginatedAdminReviews;
};

export default function AdminReviewsView() {
  const [rating, setRating] = useState<RatingFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState<AdminReview | null>(null);

  const [result, setResult] = useState<ReviewsResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  const requestKey = `${page}|${rating}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getAdminReviews({
      rating: rating === "all" ? "all" : Number(rating),
      page,
      limit: PAGE_SIZE,
    })
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          data: response.data,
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
              : "We couldn't load reviews right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, page, rating]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  const reviews = current?.data.data ?? [];
  const pagination = current?.data.pagination ?? null;
  const totalPages =
    pagination?.totalPages ??
    Math.max(1, Math.ceil((pagination?.total ?? 0) / PAGE_SIZE));
  const hasActiveFilters = rating !== "all";

  const ratingFilter: SearchFilterSelect = {
    id: "admin-review-rating",
    label: "Filter reviews by rating",
    value: rating,
    onChange: (value) => {
      setRating(value as RatingFilter);
      setPage(1);
    },
    options: RATING_OPTIONS,
    className: "lg:w-40",
  };

  function clearFilters() {
    setRating("all");
    setPage(1);
  }

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  function retry() {
    setError(null);
    refresh();
  }

  async function runDelete() {
    if (!deleteTarget) return;
    const response = await deleteAdminReview(deleteTarget.id);
    toast.success(response.message || "Review removed from the marketplace.");
    setDeleteTarget(null);
    refresh();
  }

  const columns: DataTableColumn<AdminReview>[] = [
    {
      key: "reviewer",
      header: "Reviewer",
      mobile: "primary",
      cell: (review) => (
        <div className="flex items-start gap-3">
          <UserAvatar
            name={review.reviewer.name}
            image={review.reviewer.avatar}
            size="md"
          />
          <div className="min-w-0">
            <p className="line-clamp-1 text-sm font-semibold text-ink">
              {review.reviewer.name}
            </p>
            {review.reviewer.email ? (
              <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                {review.reviewer.email}
              </p>
            ) : null}
            <p className="mt-1 text-[11px] text-slate-400">
              {formatDate(review.createdAt)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "seller",
      header: "Seller",
      mobileLabel: "Seller",
      className: "min-w-[170px]",
      cell: (review) => (
        <div className="min-w-0">
          <p className="line-clamp-1 text-xs font-semibold text-ink">
            {review.seller.businessName ?? review.seller.name}
          </p>
          {review.seller.businessName ? (
            <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
              {review.seller.name}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "listing",
      header: "Listing",
      mobileLabel: "Listing",
      className: "min-w-[220px]",
      cell: (review) => (
        <div className="flex items-center gap-2.5">
          <ListingThumb
            image={review.listing.image}
            title={review.listing.title}
            className="size-10 rounded-lg"
          />
          <span className="line-clamp-2 min-w-[120px] max-w-40 text-xs font-medium text-slate-600">
            {review.listing.title}
          </span>
        </div>
      ),
    },
    {
      key: "rating",
      header: "Rating",
      mobileLabel: "Rating",
      cell: (review) => (
        <RatingStars rating={review.rating} size="sm" showValue />
      ),
    },
    {
      key: "date",
      header: "Date",
      mobileLabel: "Date",
      cell: (review) => (
        <span className="whitespace-nowrap text-xs text-slate-500">
          {formatDate(review.createdAt)}
        </span>
      ),
    },
    {
      key: "comment",
      header: "Comment",
      mobile: "full",
      cell: (review) => (
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400 lg:hidden">
            Comment
          </p>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-600 lg:mt-0">
            &ldquo;{review.comment}&rdquo;
          </p>
        </div>
      ),
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "full",
      className: "text-right",
      headerClassName: "text-right",
      cell: (review) => (
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <button
            type="button"
            onClick={() => setDeleteTarget(review)}
            className={cn(DANGER_SUBTLE_BUTTON_CLASS, "w-full lg:w-auto")}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Remove
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Community feedback"
        title="Reviews"
        description="Keep buyer feedback honest and helpful. Remove reviews that contain abuse, spam or fraudulent claims."
        action={
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className={secondaryButtonClass}
          >
            <RefreshCw
              className={cn("size-4", loading && "animate-spin")}
              aria-hidden="true"
            />
            Refresh
          </button>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load reviews"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <SearchFilterBar
            searchValue=""
            onSearchChange={() => {}}
            searchLabel="Reviews filter"
            filters={[ratingFilter]}
            actions={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={cn(subtleButtonClass, "h-11 px-4")}
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Clear filter
                </button>
              ) : undefined
            }
            className="[&>label:first-child]:hidden"
          />

          <DataTable<AdminReview>
            columns={columns}
            rows={reviews}
            getRowKey={(review) => review.id}
            loading={loading}
            skeletonRows={PAGE_SIZE}
            title="Community reviews"
            description={
              current && pagination
                ? `${pagination.total.toLocaleString("en-US")} ${
                    pagination.total === 1 ? "review" : "reviews"
                  } across the marketplace.`
                : undefined
            }
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  icon={MessageSquareText}
                  title="No reviews match this rating"
                  description="There are no reviews with the selected star rating right now. Try another rating or clear the filter."
                  action={
                    <button
                      type="button"
                      onClick={clearFilters}
                      className={secondaryButtonClass}
                    >
                      <X className="size-4" aria-hidden="true" />
                      Clear filter
                    </button>
                  }
                />
              ) : (
                <EmptyState
                  icon={MessageSquareText}
                  title="No reviews yet"
                  description="Reviews left by buyers after delivered orders will appear here for moderation."
                />
              )
            }
            footer={
              !loading && current && reviews.length > 0 && pagination ? (
                <Pagination
                  page={pagination.page}
                  totalPages={totalPages}
                  totalItems={pagination.total}
                  pageSize={pagination.limit || PAGE_SIZE}
                  onPageChange={(nextPage) => {
                    setPage(nextPage);
                    if (typeof window !== "undefined") {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                />
              ) : undefined
            }
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={
          deleteTarget
            ? `Remove review by ${deleteTarget.reviewer.name}?`
            : "Remove review?"
        }
        description={
          deleteTarget ? (
            <>
              This permanently removes the {deleteTarget.rating}-star review for{" "}
              <span className="font-semibold text-ink">
                {deleteTarget.listing.title}
              </span>{" "}
              from the marketplace. Use this for abusive, spam or fraudulent
              reviews. The seller&apos;s rating average will update right away,
              and this can&apos;t be undone.
            </>
          ) : (
            ""
          )
        }
        confirmLabel="Remove review"
        variant="danger"
        onConfirm={runDelete}
      />
    </div>
  );
}

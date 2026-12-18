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
import DemoDataNotice from "@/components/dashboard/DemoDataNotice";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import ListingThumb from "@/components/dashboard/ListingThumb";
import PageHeader from "@/components/dashboard/PageHeader";
import RatingStars from "@/components/dashboard/RatingStars";
import SearchFilterBar, {
  type SearchFilterSelect,
} from "@/components/dashboard/SearchFilterBar";
import UserAvatar from "@/components/dashboard/UserAvatar";
import {
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import { ReportedBadge } from "@/components/dashboard/admin/AdminBadges";
import { cn, formatDate } from "@/lib/format";
import {
  deleteAdminReview,
  getAdminReviews,
} from "@/lib/services/admin";
import type { AdminReview } from "@/lib/types/admin";

const SEARCH_DEBOUNCE_MS = 350;

const DANGER_SUBTLE_BUTTON_CLASS =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:pointer-events-none disabled:opacity-60";

type RatingFilter = "all" | "1" | "2" | "3" | "4" | "5";
type ReportedFilter = "all" | "reported";

const RATING_OPTIONS: Array<{ label: string; value: RatingFilter }> = [
  { label: "All ratings", value: "all" },
  { label: "5 stars", value: "5" },
  { label: "4 stars", value: "4" },
  { label: "3 stars", value: "3" },
  { label: "2 stars", value: "2" },
  { label: "1 star", value: "1" },
];

const REPORTED_OPTIONS: Array<{ label: string; value: ReportedFilter }> = [
  { label: "All reviews", value: "all" },
  { label: "Reported only", value: "reported" },
];

type ReviewsResult = {
  key: string;
  data: AdminReview[];
  isMock: boolean;
};

export default function AdminReviewsView() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState<RatingFilter>("all");
  const [reported, setReported] = useState<ReportedFilter>("all");
  const [reloadKey, setReloadKey] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState<AdminReview | null>(null);

  const [result, setResult] = useState<ReviewsResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const requestKey = `admin-reviews-${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getAdminReviews()
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          data: response.data,
          isMock: response.isMock,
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
  }, [requestKey]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  const reviews = current?.data ?? [];
  const needle = search.toLowerCase();

  const filtered = reviews.filter((review) => {
    if (rating !== "all" && review.rating !== Number(rating)) return false;
    if (reported === "reported" && !review.flagged) return false;
    if (!needle) return true;

    const haystack = [
      review.id,
      review.reviewer.name,
      review.reviewer.email ?? "",
      review.seller.name,
      review.seller.businessName ?? "",
      review.listing.title,
      review.comment,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) /
        reviews.length
      : 0;
  const reportedCount = reviews.filter((review) => review.flagged).length;
  const hasActiveFilters =
    Boolean(search) || rating !== "all" || reported !== "all";

  const ratingFilter: SearchFilterSelect = {
    id: "admin-review-rating",
    label: "Filter reviews by rating",
    value: rating,
    onChange: (value) => setRating(value as RatingFilter),
    options: RATING_OPTIONS,
    className: "lg:w-40",
  };

  const reportedFilter: SearchFilterSelect = {
    id: "admin-review-reported",
    label: "Filter reviews by report status",
    value: reported,
    onChange: (value) => setReported(value as ReportedFilter),
    options: REPORTED_OPTIONS,
    className: "lg:w-44",
  };

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setRating("all");
    setReported("all");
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
    await deleteAdminReview(deleteTarget.id);
    toast.success("Review removed from the marketplace.");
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
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-slate-400">
                {formatDate(review.createdAt)}
              </span>
              {review.flagged ? <ReportedBadge /> : null}
            </div>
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
        description="Keep buyer feedback honest and helpful. Remove reviews that contain abuse, spam or personal attacks."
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
          <DemoDataNotice
            show={Boolean(current?.isMock)}
            message="Preview data — the admin reviews API isn't connected yet, so this moderation queue uses sample reviews from src/lib/mock. Search, filters and removal work on the sample set."
          />

          <SearchFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchLabel="Search reviews"
            searchPlaceholder="Search by reviewer, seller, listing or comment…"
            filters={[ratingFilter, reportedFilter]}
            actions={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={cn(subtleButtonClass, "h-11 px-4")}
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Clear filters
                </button>
              ) : undefined
            }
          />

          <DataTable<AdminReview>
            columns={columns}
            rows={filtered}
            getRowKey={(review) => review.id}
            loading={loading}
            skeletonRows={6}
            title="Community reviews"
            description={
              current
                ? `Showing ${filtered.length} of ${reviews.length} ${
                    reviews.length === 1 ? "review" : "reviews"
                  } across the marketplace.`
                : undefined
            }
            headerAction={
              !loading && current && reviews.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-brand-50/80 px-3 py-1.5 ring-1 ring-brand-100/70">
                    <RatingStars
                      rating={Math.round(averageRating)}
                      size="sm"
                    />
                    <span className="text-[11px] font-semibold text-brand-800">
                      {averageRating.toFixed(1)} / 5 average
                    </span>
                  </span>
                  {reportedCount > 0 ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200/80">
                      {reportedCount} reported
                    </span>
                  ) : null}
                </div>
              ) : undefined
            }
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  icon={MessageSquareText}
                  title="No reviews match your filters"
                  description={
                    search
                      ? `We couldn't find any reviews matching “${search}”. Try a different search or reset the filters.`
                      : "There are no reviews matching this rating and report combination right now."
                  }
                  action={
                    <button
                      type="button"
                      onClick={clearFilters}
                      className={secondaryButtonClass}
                    >
                      <X className="size-4" aria-hidden="true" />
                      Clear filters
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
              from the marketplace. The seller&apos;s rating average will update
              right away, and this can&apos;t be undone.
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

"use client";

import {
  AlertTriangle,
  ArrowRight,
  Heart,
  MessageSquareText,
  Package,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartCard from "@/components/dashboard/ChartCard";
import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import DemoDataNotice from "@/components/dashboard/DemoDataNotice";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import ListingThumb from "@/components/dashboard/ListingThumb";
import PageHeader from "@/components/dashboard/PageHeader";
import RatingStars from "@/components/dashboard/RatingStars";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
  subtleButtonClass,
  textLinkClass,
} from "@/components/dashboard/styles";
import {
  cn,
  formatBDT,
  formatCompactBDT,
  formatDate,
  shortOrderId,
} from "@/lib/format";
import { getMyReviews, getUserStats } from "@/lib/services/user";
import type {
  Order,
  UserDashboardStats,
  UserReview,
} from "@/lib/types/user";

function ReviewsListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading recent reviews"
      className="mt-4 flex-1 space-y-4"
    >
      <span className="sr-only">Loading recent reviews…</span>
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="space-y-2.5 border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
        >
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-3.5 w-40 rounded-lg" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
      ))}
    </div>
  );
}

function RecentReviewsCard({
  reviews,
  loading,
  error,
  onRetry,
}: {
  reviews: UserReview[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  return (
    <section className={cn(panelClass, "flex h-full flex-col p-5 sm:p-6")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-[-0.02em] text-ink">
            Recent reviews
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            What you&apos;ve shared about your delivered orders.
          </p>
        </div>
        <Link
          href="/dashboard/user/reviews"
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-100 transition hover:bg-brand-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          View all
          <ArrowRight className="size-3" aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <ReviewsListSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="mt-4 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-rose-200 bg-rose-50/50 px-5 py-8 text-center"
        >
          <span className="grid size-12 place-items-center rounded-2xl bg-white text-rose-600 ring-1 ring-rose-100">
            <AlertTriangle className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-semibold text-ink">
            We couldn&apos;t load your recent reviews
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
            {error}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className={cn(secondaryButtonClass, "mt-4 h-9 px-4 text-xs")}
          >
            Try again
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          compact
          icon={MessageSquareText}
          title="No reviews yet"
          description="Once one of your delivered orders arrives, share how it went to help other buyers."
          action={
            <Link href="/dashboard/user/orders" className={subtleButtonClass}>
              View my orders
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
          className="mt-5 flex-1"
        />
      ) : (
        <ul className="mt-4 flex-1 divide-y divide-slate-100">
          {reviews.map((review) => (
            <li key={review.id} className="py-3.5 first:pt-1 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <p className="line-clamp-1 text-sm font-semibold text-ink">
                  {review.orderId ? (
                    <Link
                      href={`/dashboard/user/orders/${review.orderId}`}
                      className="rounded-sm transition hover:text-brand-700 hover:underline hover:underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                    >
                      {review.listing.title}
                    </Link>
                  ) : (
                    review.listing.title
                  )}
                </p>
                <RatingStars
                  rating={review.rating}
                  size="sm"
                  className="shrink-0 pt-0.5"
                />
              </div>
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                &ldquo;{review.comment}&rdquo;
              </p>
              <p className="mt-1.5 text-[11px] text-slate-400">
                {formatDate(review.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const RECENT_ORDER_COLUMNS: DataTableColumn<Order>[] = [
  {
    key: "order",
    header: "Order ID",
    mobile: "hidden",
    cell: (order) => (
      <div>
        <p className="font-semibold text-ink">
          {shortOrderId(order.id, order.orderNumber)}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          {formatDate(order.createdAt)}
        </p>
      </div>
    ),
  },
  {
    key: "listing",
    header: "Listing",
    mobile: "primary",
    cell: (order) => (
      <div className="flex items-center gap-3">
        <ListingThumb
          image={order.listing.image}
          title={order.listing.title}
          className="size-12 rounded-xl"
        />
        <div className="min-w-0">
          <p className="line-clamp-1 text-sm font-semibold text-ink">
            {order.listing.title}
          </p>
          <p className="mt-0.5 text-xs text-slate-400 lg:hidden">
            {shortOrderId(order.id, order.orderNumber)} ·{" "}
            {formatDate(order.createdAt)}
          </p>
          <p className="mt-0.5 hidden text-xs text-slate-400 lg:block">
            {order.listing.category ?? "Marketplace find"}
          </p>
        </div>
      </div>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    mobileLabel: "Amount",
    cell: (order) => (
      <span className="whitespace-nowrap font-semibold text-ink">
        {formatBDT(order.amount)}
      </span>
    ),
  },
  {
    key: "payment",
    header: "Payment",
    mobileLabel: "Payment",
    cell: (order) => (
      <StatusBadge status={order.paymentStatus} kind="payment" />
    ),
  },
  {
    key: "status",
    header: "Order status",
    mobileLabel: "Order status",
    cell: (order) => (
      <StatusBadge status={order.orderStatus} kind="order" />
    ),
  },
  {
    key: "action",
    header: <span className="sr-only">Action</span>,
    mobile: "full",
    className: "text-right",
    headerClassName: "text-right",
    cell: (order) => (
      <Link
        href={`/dashboard/user/orders/${order.id}`}
        className={cn(subtleButtonClass, "w-full lg:w-auto")}
      >
        View
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    ),
  },
];

type OverviewResult = {
  key: string;
  stats: UserDashboardStats;
  isMock: boolean;
};

export default function UserOverviewView({ firstName }: { firstName: string }) {
  const [reloadKey, setReloadKey] = useState(0);
  const [reviewsReloadKey, setReviewsReloadKey] = useState(0);
  const requestKey = `overview-${reloadKey}`;
  const reviewsRequestKey = `overview-reviews-${reviewsReloadKey}`;
  const [result, setResult] = useState<OverviewResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );
  const [reviewsResult, setReviewsResult] = useState<{
    key: string;
    reviews: UserReview[];
  } | null>(null);
  const [reviewsError, setReviewsError] = useState<{
    key: string;
    message: string;
  } | null>(null);

  const loading =
    result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;
  const reviewsLoading =
    reviewsResult?.key !== reviewsRequestKey &&
    reviewsError?.key !== reviewsRequestKey;
  const reviewsErrorMessage =
    reviewsError?.key === reviewsRequestKey ? reviewsError.message : null;

  useEffect(() => {
    let cancelled = false;

    getUserStats()
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          stats: response.data,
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
              : "We couldn't load your dashboard right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  useEffect(() => {
    let cancelled = false;

    getMyReviews()
      .then((response) => {
        if (cancelled) return;
        setReviewsResult({
          key: reviewsRequestKey,
          reviews: response.data,
        });
        setReviewsError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setReviewsError({
          key: reviewsRequestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load your reviews right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [reviewsRequestKey]);

  const stats = current?.stats ?? null;
  const isMock = current?.isMock ?? false;
  const currentReviews =
    reviewsResult?.key === reviewsRequestKey ? reviewsResult.reviews : [];

  const chartData = (stats?.monthlySpending ?? []).map((entry) => ({
    month: entry.month,
    amount: Number(entry.amount) || 0,
  }));
  const recentOrders = stats?.recentOrders ?? [];
  const recentReviews = currentReviews.slice(0, 3);

  function retry() {
    setError(null);
    setReloadKey((value) => value + 1);
  }

  function retryReviews() {
    setReviewsError(null);
    setReviewsReloadKey((value) => value + 1);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Buyer dashboard"
        title={`Welcome back, ${firstName}`}
        description="A quick look at your orders, spending and saved finds — everything in one calm place."
        action={
          <>
            <Link
              href="/dashboard/user/orders"
              className={secondaryButtonClass}
            >
              <Package className="size-4" aria-hidden="true" />
              My orders
            </Link>
            <Link href="/listings" className={primaryButtonClass}>
              <ShoppingBag className="size-4" aria-hidden="true" />
              Browse listings
            </Link>
          </>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load your overview"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <DemoDataNotice
            show={isMock}
            message="Preview data — the buyer stats API isn't connected yet, so these cards, the chart and recent activity use sample data from src/lib/mock for review."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              icon={Package}
              tone="brand"
              label="Total Orders"
              value={stats ? stats.totalOrders.toLocaleString("en-US") : "—"}
              hint="Orders placed across all statuses"
              loading={loading}
            />
            <StatCard
              icon={Wallet}
              tone="violet"
              label="Total Spent"
              value={stats ? formatBDT(stats.totalSpent) : "—"}
              hint="Lifetime spend on Bechedaw.com"
              loading={loading}
            />
            <StatCard
              icon={Heart}
              tone="rose"
              label="Wishlist"
              value={stats ? stats.wishlistCount.toLocaleString("en-US") : "—"}
              hint="Finds saved for later"
              loading={loading}
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:gap-5">
            <ChartCard
              title="Monthly spending"
              description="What you've spent on pre-loved finds over the last six months (BDT)."
              loading={loading}
              empty={!loading && chartData.length === 0}
              emptyMessage="No spending recorded yet — your first order will show up here."
              className="h-full"
            >
              <div
                role="img"
                aria-label="Area chart showing your monthly spending in BDT over the last six months"
                className="h-full w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="user-spending-fill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#1d4ef5"
                          stopOpacity={0.28}
                        />
                        <stop
                          offset="100%"
                          stopColor="#1d4ef5"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="4 6"
                      vertical={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      dy={8}
                      tick={{ fontSize: 11, fill: "#64748b", fontWeight: 600 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      width={54}
                      tick={{ fontSize: 11, fill: "#94a3b8" }}
                      tickFormatter={(value) =>
                        formatCompactBDT(Number(value)).replace("BDT ", "৳")
                      }
                    />
                    <Tooltip
                      cursor={{
                        stroke: "#99b7ff",
                        strokeWidth: 1.5,
                        strokeDasharray: "4 4",
                      }}
                      formatter={(value) => [formatBDT(Number(value)), "Spent"]}
                      labelStyle={{
                        color: "#0a1433",
                        fontWeight: 600,
                        marginBottom: 4,
                      }}
                      contentStyle={{
                        borderRadius: 14,
                        border: "1px solid #dde7ff",
                        boxShadow:
                          "0 20px 45px -24px rgba(11,23,69,0.4)",
                        fontSize: 12,
                        padding: "10px 12px",
                        background: "#ffffff",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#1d4ef5"
                      strokeWidth={2.5}
                      fill="url(#user-spending-fill)"
                      activeDot={{
                        r: 5,
                        fill: "#1d4ef5",
                        stroke: "#ffffff",
                        strokeWidth: 2,
                      }}
                      dot={{ r: 2.5, fill: "#1d4ef5", strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <RecentReviewsCard
              reviews={recentReviews}
              loading={reviewsLoading}
              error={reviewsErrorMessage}
              onRetry={retryReviews}
            />
          </div>

          <DataTable<Order>
            title="Recent orders"
            description="Your latest purchases and where they are in the delivery journey."
            headerAction={
              <Link
                href="/dashboard/user/orders"
                className={textLinkClass}
              >
                View all orders
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
            columns={RECENT_ORDER_COLUMNS}
            rows={recentOrders}
            getRowKey={(order) => order.id}
            loading={loading}
            skeletonRows={4}
            emptyState={
              <EmptyState
                icon={Package}
                title="No orders yet"
                description="When you buy something on Bechedaw.com, it will show up here so you can track delivery and leave reviews."
                action={
                  <Link href="/listings" className={primaryButtonClass}>
                    <ShoppingBag className="size-4" aria-hidden="true" />
                    Browse listings
                  </Link>
                }
              />
            }
            footer={
              !loading && recentOrders.length > 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Showing your {recentOrders.length} most recent{" "}
                    {recentOrders.length === 1 ? "order" : "orders"}
                  </p>
                  <Link
                    href="/dashboard/user/orders"
                    className={subtleButtonClass}
                  >
                    View all orders
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              ) : undefined
            }
          />
        </>
      )}
    </div>
  );
}

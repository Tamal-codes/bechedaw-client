"use client";

import {
  ArrowRight,
  CircleDollarSign,
  Clock3,
  Package,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartCard from "@/components/dashboard/ChartCard";
import DemoDataNotice from "@/components/dashboard/DemoDataNotice";
import ErrorState from "@/components/dashboard/ErrorState";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { cn, formatBDT, formatCompactBDT } from "@/lib/format";
import { getAdminStats } from "@/lib/services/admin";
import type { AdminStats } from "@/lib/types/admin";

const TOOLTIP_STYLE = {
  borderRadius: 14,
  border: "1px solid #dde7ff",
  boxShadow: "0 20px 45px -24px rgba(11,23,69,0.4)",
  fontSize: 12,
  padding: "10px 12px",
  background: "#ffffff",
};

const DONUT_COLORS = {
  active: "#10b981",
  pending: "#f59e0b",
  sold: "#0ea5e9",
  other: "#cbd5e1",
};

type OverviewResult = {
  key: string;
  stats: AdminStats;
  isMock: boolean;
};

function buildLineData(stats: AdminStats | null) {
  const months = new Set<string>();
  for (const entry of stats?.monthlyListings ?? []) months.add(entry.month);
  for (const entry of stats?.monthlyOrders ?? []) months.add(entry.month);

  const listingMap = new Map(
    (stats?.monthlyListings ?? []).map((entry) => [entry.month, entry.count]),
  );
  const orderMap = new Map(
    (stats?.monthlyOrders ?? []).map((entry) => [entry.month, entry.count]),
  );

  return [...months].map((month) => ({
    month,
    listings: listingMap.get(month) ?? 0,
    orders: orderMap.get(month) ?? 0,
  }));
}

function PendingApplicationsCard({
  count,
  trend,
  loading,
}: {
  count: number;
  trend: AdminStats["applicationTrend"];
  loading: boolean;
}) {
  return (
    <section className={cn(panelClass, "flex h-full flex-col p-5 sm:p-6")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold tracking-[-0.02em] text-ink">
            Pending applications
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Seller applications waiting for review.
          </p>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-100">
          <Clock3 className="size-5" aria-hidden="true" />
        </span>
      </div>

      {loading ? (
        <div aria-busy="true" className="mt-5 flex flex-1 flex-col">
          <Skeleton className="h-9 w-20 rounded-xl" />
          <Skeleton className="mt-3 h-3 w-36" />
          <Skeleton className="mt-5 h-28 w-full rounded-2xl" />
          <Skeleton className="mt-auto h-9 w-40 rounded-full" />
        </div>
      ) : (
        <>
          <p className="mt-4 text-3xl font-semibold tracking-[-0.05em] text-ink">
            {count.toLocaleString("en-US")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {count === 1
              ? "application waiting for a decision"
              : "applications waiting for a decision"}
          </p>

          <div className="mt-4 h-28 w-full">
            {trend.length > 0 ? (
              <div
                role="img"
                aria-label="Area chart showing seller applications and approvals over the last six months"
                className="h-full w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={trend}
                    margin={{ top: 4, right: 4, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="admin-application-fill"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#f59e0b"
                          stopOpacity={0.28}
                        />
                        <stop
                          offset="100%"
                          stopColor="#f59e0b"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" hide />
                    <YAxis hide domain={[0, "dataMax + 1"]} />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      labelStyle={{
                        color: "#0a1433",
                        fontWeight: 600,
                        marginBottom: 4,
                      }}
                      formatter={(value, name) => [
                        Number(value),
                        name === "approved" ? "Approved" : "Applications",
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="applications"
                      name="applications"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      fill="url(#admin-application-fill)"
                      dot={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="approved"
                      name="approved"
                      stroke="#10b981"
                      strokeWidth={2}
                      fill="transparent"
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="grid h-full place-items-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 text-xs text-slate-400">
                No application trend yet.
              </div>
            )}
          </div>

          <div className="mt-auto pt-4">
            <Link
              href="/dashboard/admin/sellers"
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 ring-1 ring-amber-200/80 transition hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-100"
            >
              Review applications
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </>
      )}
    </section>
  );
}

export default function AdminOverviewView() {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `admin-overview-${reloadKey}`;
  const [result, setResult] = useState<OverviewResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  useEffect(() => {
    let cancelled = false;

    getAdminStats()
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
              : "We couldn't load the admin overview right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const stats = current?.stats ?? null;
  const isMock = current?.isMock ?? false;

  const lineData = buildLineData(stats);
  const revenueData = (stats?.monthlyRevenue ?? []).map((entry) => ({
    month: entry.month,
    amount: Number(entry.amount) || 0,
  }));
  const topCategories = (stats?.topCategories ?? []).slice(0, 6);

  const listingBreakdown = stats
    ? [
        {
          name: "Active",
          value: stats.listings.active,
          color: DONUT_COLORS.active,
        },
        {
          name: "Pending",
          value: stats.listings.pending,
          color: DONUT_COLORS.pending,
        },
        {
          name: "Sold",
          value: stats.listings.sold,
          color: DONUT_COLORS.sold,
        },
        {
          name: "Other",
          value: Math.max(
            0,
            stats.listings.total -
              stats.listings.active -
              stats.listings.pending -
              stats.listings.sold,
          ),
          color: DONUT_COLORS.other,
        },
      ].filter((entry) => entry.value > 0)
    : [];

  function retry() {
    setError(null);
    setReloadKey((value) => value + 1);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin dashboard"
        title="Platform overview"
        description="Marketplace health, seller applications and order activity across Bechedaw.com — all in one place."
        action={
          <>
            <Link
              href="/dashboard/admin/sellers"
              className={secondaryButtonClass}
            >
              <Store className="size-4" aria-hidden="true" />
              Review sellers
            </Link>
            <Link
              href="/dashboard/admin/listings"
              className={primaryButtonClass}
            >
              <Package className="size-4" aria-hidden="true" />
              Moderate listings
            </Link>
          </>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load the admin overview"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <DemoDataNotice
            show={isMock}
            message="Preview data — the admin stats API isn't connected yet, so these cards and charts use sample data from src/lib/mock for review."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              icon={Users}
              tone="brand"
              label="Total Users"
              value={stats ? stats.totalUsers.toLocaleString("en-US") : "—"}
              hint="Registered community members"
              loading={loading}
            />
            <StatCard
              icon={Store}
              tone="violet"
              label="Total Sellers"
              value={
                stats
                  ? stats.totalSellers.approved.toLocaleString("en-US")
                  : "—"
              }
              hint={
                stats
                  ? `${stats.totalSellers.pending.toLocaleString("en-US")} pending application${
                      stats.totalSellers.pending === 1 ? "" : "s"
                    }`
                  : "Approved storefronts"
              }
              loading={loading}
            />
            <StatCard
              icon={Package}
              tone="emerald"
              label="Total Listings"
              value={
                stats ? stats.listings.total.toLocaleString("en-US") : "—"
              }
              hint={
                stats
                  ? `${stats.listings.active} active · ${stats.listings.pending} pending · ${stats.listings.sold} sold`
                  : "Active, pending and sold items"
              }
              loading={loading}
            />
            <StatCard
              icon={ShoppingBag}
              tone="amber"
              label="Total Orders"
              value={stats ? stats.totalOrders.toLocaleString("en-US") : "—"}
              hint="Orders placed platform-wide"
              loading={loading}
            />
            <StatCard
              icon={CircleDollarSign}
              tone="rose"
              label="Total Revenue"
              value={stats ? formatCompactBDT(stats.totalRevenue) : "—"}
              hint="Paid order revenue"
              loading={loading}
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-3 xl:gap-5">
            <ChartCard
              title="Listings vs orders"
              description="New listings and orders over the last six months."
              loading={loading}
              empty={!loading && lineData.length === 0}
              emptyMessage="No listing or order activity recorded yet."
              className="xl:col-span-2"
            >
              <div
                role="img"
                aria-label="Line chart comparing monthly listings and orders over the last six months"
                className="h-full w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={lineData}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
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
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      width={34}
                      tick={{ fontSize: 11, fill: "#94a3b8" }}
                    />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      labelStyle={{
                        color: "#0a1433",
                        fontWeight: 600,
                        marginBottom: 4,
                      }}
                      formatter={(value, name) => [
                        Number(value).toLocaleString("en-US"),
                        name === "Orders" ? "Orders" : "Listings",
                      ]}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: 11, paddingTop: 10 }}
                      iconType="circle"
                    />
                    <Line
                      type="monotone"
                      dataKey="listings"
                      name="Listings"
                      stroke="#1d4ef5"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: "#1d4ef5", strokeWidth: 0 }}
                      activeDot={{
                        r: 5,
                        fill: "#1d4ef5",
                        stroke: "#ffffff",
                        strokeWidth: 2,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="orders"
                      name="Orders"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: "#10b981", strokeWidth: 0 }}
                      activeDot={{
                        r: 5,
                        fill: "#10b981",
                        stroke: "#ffffff",
                        strokeWidth: 2,
                      }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Monthly revenue"
              description="Paid order revenue over the last six months."
              loading={loading}
              empty={!loading && revenueData.length === 0}
              emptyMessage="No revenue recorded yet."
            >
              <div
                role="img"
                aria-label="Bar chart showing monthly revenue in BDT"
                className="h-full w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={revenueData}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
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
                      width={48}
                      tick={{ fontSize: 11, fill: "#94a3b8" }}
                      tickFormatter={(value) =>
                        formatCompactBDT(Number(value)).replace("BDT ", "৳")
                      }
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(29,78,245,0.06)" }}
                      contentStyle={TOOLTIP_STYLE}
                      labelStyle={{
                        color: "#0a1433",
                        fontWeight: 600,
                        marginBottom: 4,
                      }}
                      formatter={(value) => [formatBDT(Number(value)), "Revenue"]}
                    />
                    <Bar
                      dataKey="amount"
                      name="Revenue"
                      fill="#1d4ef5"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={34}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <div className="grid gap-4 xl:grid-cols-3 xl:gap-5">
            <ChartCard
              title="Listing status"
              description="Where every listing sits right now."
              loading={loading}
              empty={!loading && listingBreakdown.length === 0}
              emptyMessage="No listings to break down yet."
            >
              <div className="flex h-full flex-col">
                <div className="relative min-h-0 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip
                        contentStyle={TOOLTIP_STYLE}
                        formatter={(value, name) => [
                          `${Number(value).toLocaleString("en-US")} listings`,
                          String(name ?? ""),
                        ]}
                      />
                      <Pie
                        data={listingBreakdown}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={58}
                        outerRadius={84}
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {listingBreakdown.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 grid place-items-center">
                    <div className="text-center">
                      <p className="text-2xl font-semibold tracking-[-0.04em] text-ink">
                        {stats
                          ? stats.listings.total.toLocaleString("en-US")
                          : "—"}
                      </p>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                        Listings
                      </p>
                    </div>
                  </div>
                </div>
                <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
                  {listingBreakdown.map((entry) => (
                    <li
                      key={entry.name}
                      className="flex items-center justify-between gap-2 text-[11px]"
                    >
                      <span className="flex min-w-0 items-center gap-1.5 text-slate-500">
                        <span
                          aria-hidden="true"
                          className="size-2 rounded-full"
                          style={{ backgroundColor: entry.color }}
                        />
                        <span className="truncate">{entry.name}</span>
                      </span>
                      <span className="font-semibold text-ink">
                        {entry.value}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>

            <ChartCard
              title="Top categories"
              description="Categories with the most listings."
              loading={loading}
              empty={!loading && topCategories.length === 0}
              emptyMessage="No category activity yet."
            >
              <div
                role="img"
                aria-label="Horizontal bar chart showing the categories with the most listings"
                className="h-full w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={topCategories}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="4 6"
                      horizontal={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis type="number" hide allowDecimals={false} />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={96}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: "#64748b", fontWeight: 600 }}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(124,58,237,0.06)" }}
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(value) =>
                        `${Number(value).toLocaleString("en-US")} listings`
                      }
                    />
                    <Bar
                      dataKey="count"
                      name="Listings"
                      fill="#7c3aed"
                      radius={[0, 8, 8, 0]}
                      barSize={16}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <PendingApplicationsCard
              count={stats?.pendingSellerApplications ?? 0}
              trend={stats?.applicationTrend ?? []}
              loading={loading}
            />
          </div>
        </>
      )}
    </div>
  );
}

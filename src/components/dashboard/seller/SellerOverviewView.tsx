"use client";

import {
  ArrowRight,
  CircleDollarSign,
  Package,
  PlusCircle,
  ShoppingBag,
  Tags,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartCard from "@/components/dashboard/ChartCard";
import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import ListingThumb from "@/components/dashboard/ListingThumb";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import {
  primaryButtonClass,
  secondaryButtonClass,
  subtleButtonClass,
  textLinkClass,
} from "@/components/dashboard/styles";
import { formatBDT, formatCompactBDT, formatDate } from "@/lib/format";
import { getSellerStats } from "@/lib/services/seller";
import type {
  SellerDashboardStats,
  SellerRecentOrder,
} from "@/lib/services/seller";

const TOOLTIP_STYLE = {
  borderRadius: 14,
  border: "1px solid #dde7ff",
  boxShadow: "0 20px 45px -24px rgba(11,23,69,0.4)",
  fontSize: 12,
  padding: "10px 12px",
  background: "#ffffff",
};

const STATUS_COLORS: Record<string, string> = {
  active: "#10b981",
  approved: "#10b981",
  pending: "#f59e0b",
  sold: "#0ea5e9",
  rejected: "#ef4444",
  inactive: "#94a3b8",
  draft: "#cbd5e1",
};

const FALLBACK_COLORS = [
  "#1d4ef5",
  "#10b981",
  "#f59e0b",
  "#0ea5e9",
  "#7c3aed",
  "#ef4444",
];

function sliceColor(name: string, index: number): string {
  return STATUS_COLORS[name.trim().toLowerCase()] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

const RECENT_ORDER_COLUMNS: DataTableColumn<SellerRecentOrder>[] = [
  {
    key: "order",
    header: "Order",
    mobile: "hidden",
    cell: (order) => (
      <div>
        <p className="font-semibold text-ink">{order.id.slice(-6)}</p>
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
          image={order.listingImage}
          title={order.listingTitle}
          className="size-12 rounded-xl"
        />
        <div className="min-w-0">
          <p className="line-clamp-1 text-sm font-semibold text-ink">
            {order.listingTitle}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            {order.buyerName}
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
];

type OverviewResult = {
  key: string;
  stats: SellerDashboardStats;
};

export default function SellerOverviewView() {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `seller-overview-${reloadKey}`;
  const [result, setResult] = useState<OverviewResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  useEffect(() => {
    let cancelled = false;

    getSellerStats()
      .then((stats) => {
        if (cancelled) return;
        setResult({ key: requestKey, stats });
        setError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError({
          key: requestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load your storefront overview right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const stats = current?.stats ?? null;
  const monthlyRevenue = stats?.monthlyRevenue ?? [];
  const listingStatusDistribution = stats?.listingStatusDistribution ?? [];
  const recentOrders = stats?.recentOrders ?? [];

  function retry() {
    setError(null);
    setReloadKey((value) => value + 1);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seller workspace"
        title="Your storefront at a glance"
        description="Track your listings, orders and revenue — everything in one calm place."
        action={
          <>
            <Link
              href="/dashboard/seller/listings"
              className={secondaryButtonClass}
            >
              <Tags className="size-4" aria-hidden="true" />
              My listings
            </Link>
            <Link
              href="/dashboard/seller/listings/create"
              className={primaryButtonClass}
            >
              <PlusCircle className="size-4" aria-hidden="true" />
              Create listing
            </Link>
          </>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load your storefront overview"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Tags}
              tone="brand"
              label="Total Listings"
              value={stats ? stats.listings.total.toLocaleString("en-US") : "—"}
              hint={
                stats
                  ? `${stats.listings.active} active · ${stats.listings.pending} pending · ${stats.listings.sold} sold`
                  : "Active, pending and sold items"
              }
              loading={loading}
            />
            <StatCard
              icon={ShoppingBag}
              tone="emerald"
              label="Total Orders"
              value={stats ? stats.totalOrders.toLocaleString("en-US") : "—"}
              hint="Orders placed for your listings"
              loading={loading}
            />
            <StatCard
              icon={CircleDollarSign}
              tone="violet"
              label="Total Revenue"
              value={stats ? formatBDT(stats.totalRevenue) : "—"}
              hint="Paid order revenue"
              loading={loading}
            />
            <StatCard
              icon={Truck}
              tone="amber"
              label="Pending Shipments"
              value={
                stats ? stats.pendingShipments.toLocaleString("en-US") : "—"
              }
              hint="Orders waiting to be dispatched"
              loading={loading}
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-3 xl:gap-5">
            <ChartCard
              title="Monthly revenue"
              description="Paid order revenue over the last six months."
              loading={loading}
              empty={!loading && monthlyRevenue.length === 0}
              emptyMessage="No revenue recorded yet."
              className="xl:col-span-2"
            >
              <div
                role="img"
                aria-label="Bar chart showing your monthly revenue in BDT"
                className="h-full w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlyRevenue}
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
                      tickFormatter={(value) => formatCompactBDT(Number(value))}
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
                      dataKey="revenue"
                      name="Revenue"
                      fill="#1d4ef5"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={34}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Listing status"
              description="Where your listings sit right now."
              loading={loading}
              empty={!loading && listingStatusDistribution.length === 0}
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
                        data={listingStatusDistribution}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={58}
                        outerRadius={84}
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {listingStatusDistribution.map((entry, index) => (
                          <Cell
                            key={`${entry.name}-${index}`}
                            fill={sliceColor(entry.name, index)}
                          />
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
                  {listingStatusDistribution.map((entry, index) => (
                    <li
                      key={`${entry.name}-${index}`}
                      className="flex items-center justify-between gap-2 text-[11px]"
                    >
                      <span className="flex min-w-0 items-center gap-1.5 text-slate-500">
                        <span
                          aria-hidden="true"
                          className="size-2 rounded-full"
                          style={{ backgroundColor: sliceColor(entry.name, index) }}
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
          </div>

          <DataTable<SellerRecentOrder>
            title="Recent orders"
            description="Your latest sales and where they are in the delivery journey."
            headerAction={
              <Link href="/dashboard/seller/sales" className={textLinkClass}>
                View all sales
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
                description="When a buyer orders one of your listings, it will show up here so you can track payment and delivery."
                action={
                  <Link
                    href="/dashboard/seller/listings/create"
                    className={primaryButtonClass}
                  >
                    <PlusCircle className="size-4" aria-hidden="true" />
                    Create listing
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
                    href="/dashboard/seller/sales"
                    className={subtleButtonClass}
                  >
                    View all sales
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

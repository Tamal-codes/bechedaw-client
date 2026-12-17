"use client";

import {
  CircleDollarSign,
  Clock,
  Package,
  ShoppingBag,
  Store,
  Tags,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import DemoDataNotice from "@/components/dashboard/DemoDataNotice";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import {
  MOCK_ADMIN_OVERVIEW_STATS,
  MOCK_SELLER_OVERVIEW_STATS,
  type MockOverviewStat,
} from "@/lib/mock/overview";

/**
 * TEMPORARY PREVIEW FALLBACK
 * TODO: Replace these sample overviews with live stats from the API once the
 * seller/admin analytics endpoints exist. Data comes from src/lib/mock/overview.
 */

type OverviewRole = "seller" | "admin";

type IconSpec = {
  icon: LucideIcon;
  tone: "brand" | "emerald" | "amber" | "violet";
};

const ICONS: Record<
  OverviewRole,
  Record<string, IconSpec>
> = {
  seller: {
    listings: { icon: Tags, tone: "brand" },
    sales: { icon: ShoppingBag, tone: "emerald" },
    revenue: { icon: Wallet, tone: "violet" },
    orders: { icon: Clock, tone: "amber" },
  },
  admin: {
    users: { icon: Users, tone: "brand" },
    sellers: { icon: Store, tone: "emerald" },
    listings: { icon: Package, tone: "amber" },
    gmv: { icon: CircleDollarSign, tone: "violet" },
  },
};

const FALLBACK_ICON: Record<OverviewRole, IconSpec> = {
  seller: { icon: TrendingUp, tone: "brand" },
  admin: { icon: TrendingUp, tone: "brand" },
};

const COPY: Record<
  OverviewRole,
  { eyebrow: string; title: string; description: string }
> = {
  seller: {
    eyebrow: "Seller workspace",
    title: "Your storefront at a glance",
    description:
      "Track listings, sales and revenue from one calm place. Live seller analytics will plug into these cards.",
  },
  admin: {
    eyebrow: "Admin workspace",
    title: "Marketplace overview",
    description:
      "A quick pulse on members, sellers and marketplace volume. Live platform metrics will plug into these cards.",
  },
};

const STATS: Record<OverviewRole, MockOverviewStat[]> = {
  seller: MOCK_SELLER_OVERVIEW_STATS,
  admin: MOCK_ADMIN_OVERVIEW_STATS,
};

export default function SampleOverview({ role }: { role: OverviewRole }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 700);
    return () => window.clearTimeout(timer);
  }, []);

  const copy = COPY[role];
  const stats = STATS[role];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
      />

      <DemoDataNotice
        show={!loading}
        message={`Preview metrics — these four cards are sample numbers from src/lib/mock/overview until the ${role} analytics API is connected.`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const spec = ICONS[role][stat.id] ?? FALLBACK_ICON[role];
          return (
            <StatCard
              key={stat.id}
              icon={spec.icon}
              tone={spec.tone}
              label={stat.label}
              value={stat.value}
              hint={stat.hint}
              trend={stat.trend}
              loading={loading}
            />
          );
        })}
      </div>
    </div>
  );
}

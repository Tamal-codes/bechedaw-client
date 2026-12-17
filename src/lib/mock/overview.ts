/**
 * MOCK DATA — preview only.
 * TODO: Remove once seller/admin overview endpoints are available.
 */

export type MockOverviewStat = {
  id: string;
  label: string;
  value: string;
  hint: string;
  trend?: {
    value: string;
    direction: "up" | "down" | "neutral";
    label: string;
  };
};

export const MOCK_SELLER_OVERVIEW_STATS: MockOverviewStat[] = [
  {
    id: "listings",
    label: "Active Listings",
    value: "12",
    hint: "Visible in the marketplace",
    trend: { value: "+2", direction: "up", label: "this month" },
  },
  {
    id: "sales",
    label: "Total Sales",
    value: "84",
    hint: "Completed orders",
    trend: { value: "+9.4%", direction: "up", label: "vs last month" },
  },
  {
    id: "revenue",
    label: "Total Revenue",
    value: "BDT 486,500",
    hint: "Lifetime earnings",
    trend: { value: "+12.1%", direction: "up", label: "vs last month" },
  },
  {
    id: "orders",
    label: "Pending Orders",
    value: "5",
    hint: "Waiting to be fulfilled",
    trend: { value: "2 urgent", direction: "neutral", label: "needs attention" },
  },
];

export const MOCK_ADMIN_OVERVIEW_STATS: MockOverviewStat[] = [
  {
    id: "users",
    label: "Total Users",
    value: "8,420",
    hint: "Registered community members",
    trend: { value: "+6.8%", direction: "up", label: "this month" },
  },
  {
    id: "sellers",
    label: "Verified Sellers",
    value: "312",
    hint: "Approved storefronts",
    trend: { value: "+18", direction: "up", label: "this month" },
  },
  {
    id: "listings",
    label: "Active Listings",
    value: "12,480",
    hint: "Live on the marketplace",
    trend: { value: "+4.2%", direction: "up", label: "this week" },
  },
  {
    id: "gmv",
    label: "Total GMV",
    value: "BDT 2.86 Cr",
    hint: "Platform-wide sales",
    trend: { value: "+9.7%", direction: "up", label: "vs last month" },
  },
];

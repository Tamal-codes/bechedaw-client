import {
  CircleDollarSign,
  ClipboardList,
  Heart,
  LayoutDashboard,
  Package,
  PlusCircle,
  ReceiptText,
  ShoppingBag,
  Star,
  Store,
  Tags,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  getRoleHome,
  normalizeRole,
  ROLE_LABEL,
  type DashboardRole,
} from "@/lib/dashboard-types";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
};

export const DASHBOARD_NAV: Record<DashboardRole, DashboardNavItem[]> = {
  user: [
    {
      label: "Overview",
      href: "/dashboard/user",
      icon: LayoutDashboard,
      description: "Orders, spending and saved finds at a glance",
    },
    {
      label: "My Orders",
      href: "/dashboard/user/orders",
      icon: Package,
      description: "Track and manage your purchases",
    },
    {
      label: "My Reviews",
      href: "/dashboard/user/reviews",
      icon: Star,
      description: "Reviews you've left for sellers",
    },
    {
      label: "Wishlist",
      href: "/dashboard/user/wishlist",
      icon: Heart,
      description: "Listings you've saved for later",
    },
    {
      label: "Become a Seller",
      href: "/dashboard/user/become-seller",
      icon: Store,
      description: "Apply to open your own storefront",
    },
    {
      label: "Profile",
      href: "/dashboard/user/profile",
      icon: UserRound,
      description: "Manage your personal details",
    },
  ],
  seller: [
    {
      label: "Overview",
      href: "/dashboard/seller",
      icon: LayoutDashboard,
      description: "Your storefront performance at a glance",
    },
    {
      label: "My Listings",
      href: "/dashboard/seller/listings",
      icon: Tags,
      description: "Manage the items you have for sale",
    },
    {
      label: "Create Listing",
      href: "/dashboard/seller/listings/create",
      icon: PlusCircle,
      description: "List a new pre-loved item",
    },
    {
      label: "My Sales",
      href: "/dashboard/seller/sales",
      icon: CircleDollarSign,
      description: "Orders sold through your storefront",
    },
    {
      label: "My Purchases",
      href: "/dashboard/seller/purchases",
      icon: ShoppingBag,
      description: "Items you've bought as a seller",
    },
    {
      label: "Profile",
      href: "/dashboard/seller/profile",
      icon: UserRound,
      description: "Manage your seller profile",
    },
  ],
  admin: [
    {
      label: "Overview",
      href: "/dashboard/admin",
      icon: LayoutDashboard,
      description: "Platform health and marketplace activity",
    },
    {
      label: "Users",
      href: "/dashboard/admin/users",
      icon: Users,
      description: "Manage community members",
    },
    {
      label: "Sellers",
      href: "/dashboard/admin/sellers",
      icon: Store,
      description: "Review and approve seller applications",
    },
    {
      label: "Listings",
      href: "/dashboard/admin/listings",
      icon: Package,
      description: "Moderate marketplace listings",
    },
    {
      label: "Categories",
      href: "/dashboard/admin/categories",
      icon: Tags,
      description: "Organize marketplace categories",
    },
    {
      label: "Orders",
      href: "/dashboard/admin/orders",
      icon: ClipboardList,
      description: "Oversee orders across the platform",
    },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: ReceiptText,
      description: "Track payments and payouts",
    },
    {
      label: "Reviews",
      href: "/dashboard/admin/reviews",
      icon: Star,
      description: "Moderate community reviews",
    },
  ],
};

export function getNavForRole(role: unknown): DashboardNavItem[] {
  return DASHBOARD_NAV[normalizeRole(role)];
}

/**
 * Returns the nav item that matches the current path, or `null` when the page
 * isn't part of the main navigation (for example seller/admin profile pages or
 * a seller re-applying through the buyer become-seller page). Keeping this
 * separate from a fallback prevents unrelated pages from highlighting
 * "Overview" in the sidebar.
 */
export function findActiveNavItem(
  pathname: string,
  role: unknown,
): DashboardNavItem | null {
  const normalizedRole = normalizeRole(role);
  const nav = DASHBOARD_NAV[normalizedRole];
  const home = getRoleHome(normalizedRole);

  const matches = nav
    .filter((item) => {
      if (item.href === home) {
        return pathname === home;
      }
      return pathname === item.href || pathname.startsWith(`${item.href}/`);
    })
    .sort((a, b) => b.href.length - a.href.length);

  return matches[0] ?? null;
}

export function getActiveNavItem(
  pathname: string,
  role: unknown,
): DashboardNavItem {
  const normalizedRole = normalizeRole(role);
  return (
    findActiveNavItem(pathname, normalizedRole) ??
    DASHBOARD_NAV[normalizedRole][0]
  );
}

export function getHeaderTitle(pathname: string, role: unknown): string {
  if (pathname.startsWith("/dashboard/user/orders/")) return "Order Details";
  // Profile pages live outside the main nav for sellers/admins.
  if (pathname.endsWith("/profile")) return "Profile";
  // Pending/rejected sellers may re-apply through the buyer page.
  if (
    pathname === "/dashboard/user/become-seller" &&
    normalizeRole(role) === "seller"
  ) {
    return "Become a Seller";
  }

  return findActiveNavItem(pathname, role)?.label ?? "Dashboard";
}

export function getRoleDisplayName(role: unknown): string {
  return ROLE_LABEL[normalizeRole(role)];
}

export function getRoleProfilePath(role: unknown): string {
  const normalizedRole = normalizeRole(role);
  return `/dashboard/${normalizedRole}/profile`;
}

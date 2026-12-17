export type DashboardRole = "admin" | "seller" | "user";

export type SellerStatus = "pending" | "approved" | "rejected";

export const ROLE_LABEL: Record<DashboardRole, string> = {
  admin: "Admin",
  seller: "Seller",
  user: "Buyer",
};

export type DashboardUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: DashboardRole;
  sellerStatus: SellerStatus | null;
  isBanned: boolean;
};

export function normalizeRole(role: unknown): DashboardRole {
  if (role === "admin" || role === "seller" || role === "user") return role;
  return "user";
}

export function normalizeSellerStatus(status: unknown): SellerStatus | null {
  if (status === "pending" || status === "approved" || status === "rejected") {
    return status;
  }
  return null;
}

export function getRoleHome(role: unknown): string {
  const normalized = normalizeRole(role);
  if (normalized === "admin") return "/dashboard/admin";
  if (normalized === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

export function getRoleProfileHref(role: unknown): string {
  const normalized = normalizeRole(role);
  if (normalized === "admin") return "/dashboard/admin/profile";
  if (normalized === "seller") return "/dashboard/seller/profile";
  return "/dashboard/user/profile";
}

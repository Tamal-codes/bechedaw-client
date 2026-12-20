import type { ReactNode } from "react";
import { requireRole } from "@/lib/guards";

export const instant = false;

export default async function UserDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Sellers can still open /dashboard/user/become-seller to check or update a
  // pending application, so the layout allows users and sellers. Individual
  // buyer-only pages keep their own requireRole(["user"]) guard.
  await requireRole(["user", "seller"]);
  return children;
}

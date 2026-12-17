import type { ReactNode } from "react";
import SellerStatusView from "@/components/dashboard/SellerStatusView";
import { requireRole, toDashboardUser } from "@/lib/guards";

export const instant = false;

export default async function SellerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireRole(["seller"]);
  const user = toDashboardUser(session.user);

  // Seller tools stay locked until an application is approved. The root
  // dashboard layout still wraps this view in the shared dashboard shell.
  if (user.sellerStatus !== "approved") {
    return (
      <SellerStatusView
        status={user.sellerStatus === "rejected" ? "rejected" : "pending"}
        displayName={user.name}
      />
    );
  }

  return children;
}

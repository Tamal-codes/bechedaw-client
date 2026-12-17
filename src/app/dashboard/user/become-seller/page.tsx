import type { Metadata } from "next";
import BecomeSellerView from "@/components/dashboard/user/BecomeSellerView";
import { requireRole, toDashboardUser } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Become a Seller",
};

export default async function BecomeSellerPage() {
  // Pending/rejected sellers may open this page to check or update their
  // application, so sellers are allowed alongside buyers.
  const session = await requireRole(["user", "seller"]);
  const user = toDashboardUser(session.user);

  return (
    <BecomeSellerView
      displayName={user.name}
      role={user.role === "seller" ? "seller" : "user"}
    />
  );
}

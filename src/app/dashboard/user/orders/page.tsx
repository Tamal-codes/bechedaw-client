import type { Metadata } from "next";
import UserOrdersView from "@/components/dashboard/user/UserOrdersView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "My Orders",
};

export default async function UserOrdersPage() {
  await requireRole(["user"]);
  return <UserOrdersView />;
}

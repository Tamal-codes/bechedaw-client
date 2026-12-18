import type { Metadata } from "next";
import AdminOrdersView from "@/components/dashboard/admin/AdminOrdersView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Orders",
};

export default async function AdminOrdersPage() {
  await requireRole(["admin"]);
  return <AdminOrdersView />;
}

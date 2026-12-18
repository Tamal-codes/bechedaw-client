import type { Metadata } from "next";
import AdminSellersView from "@/components/dashboard/admin/AdminSellersView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Sellers",
};

export default async function AdminSellersPage() {
  await requireRole(["admin"]);
  return <AdminSellersView />;
}

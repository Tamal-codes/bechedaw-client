import type { Metadata } from "next";
import AdminTransactionsView from "@/components/dashboard/admin/AdminTransactionsView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Transactions",
};

export default async function AdminTransactionsPage() {
  await requireRole(["admin"]);
  return <AdminTransactionsView />;
}

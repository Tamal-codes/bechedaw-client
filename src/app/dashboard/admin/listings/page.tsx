import type { Metadata } from "next";
import AdminListingsView from "@/components/dashboard/admin/AdminListingsView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Listings",
};

export default async function AdminListingsPage() {
  await requireRole(["admin"]);
  return <AdminListingsView />;
}

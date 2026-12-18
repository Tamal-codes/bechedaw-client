import type { Metadata } from "next";
import AdminReviewsView from "@/components/dashboard/admin/AdminReviewsView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Reviews",
};

export default async function AdminReviewsPage() {
  await requireRole(["admin"]);
  return <AdminReviewsView />;
}

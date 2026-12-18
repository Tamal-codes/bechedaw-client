import type { Metadata } from "next";
import AdminCategoriesView from "@/components/dashboard/admin/AdminCategoriesView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Categories",
};

export default async function AdminCategoriesPage() {
  await requireRole(["admin"]);
  return <AdminCategoriesView />;
}

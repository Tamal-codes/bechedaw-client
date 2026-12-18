import type { Metadata } from "next";
import AdminUsersView from "@/components/dashboard/admin/AdminUsersView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Users",
};

export default async function AdminUsersPage() {
  await requireRole(["admin"]);
  return <AdminUsersView />;
}

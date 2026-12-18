import type { Metadata } from "next";
import AdminOverviewView from "@/components/dashboard/admin/AdminOverviewView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Overview",
};

export default async function AdminOverviewPage() {
  await requireRole(["admin"]);
  return <AdminOverviewView />;
}

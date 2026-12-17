import type { ReactNode } from "react";
import { requireRole } from "@/lib/guards";

export const instant = false;

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireRole(["admin"]);
  return children;
}

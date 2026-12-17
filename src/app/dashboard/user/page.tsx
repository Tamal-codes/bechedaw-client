import type { Metadata } from "next";
import UserOverviewView from "@/components/dashboard/user/UserOverviewView";
import { requireRole, toDashboardUser } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Buyer Overview",
};

export default async function UserOverviewPage() {
  const session = await requireRole(["user"]);
  const user = toDashboardUser(session.user);
  const firstName = user.name.trim().split(/\s+/)[0] || "there";

  return <UserOverviewView firstName={firstName} />;
}

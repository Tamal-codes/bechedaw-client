import type { ReactNode } from "react";
import AccountSuspended from "@/components/dashboard/AccountSuspended";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { requireSession, toDashboardUser } from "@/lib/guards";

// Dashboard pages read the session on every request, so they stream at
// request time instead of producing an instant static shell.
export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireSession();
  const user = toDashboardUser(session.user);

  if (user.isBanned) {
    return <AccountSuspended user={user} />;
  }

  return <DashboardShell user={user}>{children}</DashboardShell>;
}

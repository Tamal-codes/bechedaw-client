import { redirect } from "next/navigation";
import { getRoleHome } from "@/lib/dashboard-types";
import { requireSession, toDashboardUser } from "@/lib/guards";

export const instant = false;

export default async function DashboardIndexPage() {
  const session = await requireSession();
  const user = toDashboardUser(session.user);

  // Banned members already see the suspended screen from the dashboard layout.
  if (user.isBanned) return null;

  redirect(getRoleHome(user.role));
}

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  getRoleHome,
  normalizeRole,
  normalizeSellerStatus,
  type DashboardRole,
  type DashboardUser,
} from "@/lib/dashboard-types";

type RawSessionUser = {
  id?: unknown;
  name?: unknown;
  email?: unknown;
  image?: unknown;
  role?: unknown;
  sellerStatus?: unknown;
  isBanned?: unknown;
};

export async function getServerSession() {
  return auth.api.getSession({ headers: await headers() });
}

export async function requireSession() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  return session;
}

export async function requireRole(allowedRoles: DashboardRole[]) {
  const session = await requireSession();
  const user = session.user as RawSessionUser;
  const role = normalizeRole(user.role);

  if (!allowedRoles.includes(role)) {
    // Banned members should always land on the suspended-account screen shown
    // by the root dashboard layout, even if they opened another role's route.
    if (user.isBanned === true) {
      redirect(getRoleHome(role));
    }
    redirect("/unauthorized");
  }

  return session;
}

export function toDashboardUser(user: RawSessionUser): DashboardUser {
  const name =
    typeof user.name === "string" && user.name.trim()
      ? user.name.trim()
      : "Bechedaw member";

  return {
    id: typeof user.id === "string" ? user.id : "",
    name,
    email: typeof user.email === "string" ? user.email : "",
    image: typeof user.image === "string" && user.image ? user.image : null,
    role: normalizeRole(user.role),
    sellerStatus: normalizeSellerStatus(user.sellerStatus),
    isBanned: user.isBanned === true,
  };
}

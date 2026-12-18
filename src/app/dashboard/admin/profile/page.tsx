import type { Metadata } from "next";
import UserProfileView from "@/components/dashboard/user/UserProfileView";
import { requireRole, toDashboardUser } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Profile",
};

export default async function AdminProfilePage() {
  const session = await requireRole(["admin"]);
  const user = toDashboardUser(session.user);

  return (
    <UserProfileView
      name={user.name}
      email={user.email}
      image={user.image}
      role={user.role}
    />
  );
}

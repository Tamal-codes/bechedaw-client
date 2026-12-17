import type { Metadata } from "next";
import UserProfileView from "@/components/dashboard/user/UserProfileView";
import { requireRole, toDashboardUser } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Profile",
};

export default async function UserProfilePage() {
  const session = await requireRole(["user"]);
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

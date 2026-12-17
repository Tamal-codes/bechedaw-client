import type { Metadata } from "next";
import UserReviewsView from "@/components/dashboard/user/UserReviewsView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "My Reviews",
};

export default async function UserReviewsPage() {
  await requireRole(["user"]);
  return <UserReviewsView />;
}

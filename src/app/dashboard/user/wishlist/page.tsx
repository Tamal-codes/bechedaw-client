import type { Metadata } from "next";
import WishlistView from "@/components/dashboard/user/WishlistView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Wishlist",
};

export default async function UserWishlistPage() {
  await requireRole(["user"]);
  return <WishlistView />;
}

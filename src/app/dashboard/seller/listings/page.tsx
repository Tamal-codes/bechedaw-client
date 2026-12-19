import type { Metadata } from "next";
import SellerListingsView from "@/components/dashboard/seller/SellerListingsView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "My Listings",
};

export default async function SellerListingsPage() {
  await requireRole(["seller"]);
  return <SellerListingsView />;
}

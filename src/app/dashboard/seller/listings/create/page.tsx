import type { Metadata } from "next";
import CreateSellerListingView from "@/components/dashboard/seller/CreateSellerListingView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Create Listing",
};

export default async function CreateSellerListingPage() {
  await requireRole(["seller"]);
  return <CreateSellerListingView />;
}

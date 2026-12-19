import type { Metadata } from "next";
import EditSellerListingView from "@/components/dashboard/seller/EditSellerListingView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Edit Listing",
};

export default async function EditSellerListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["seller"]);
  const { id } = await params;

  return <EditSellerListingView listingId={id} />;
}

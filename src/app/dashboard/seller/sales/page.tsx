import type { Metadata } from "next";
import SellerSalesView from "@/components/dashboard/seller/SellerSalesView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "My Sales",
};

export default async function SellerSalesPage() {
  await requireRole(["seller"]);
  return <SellerSalesView />;
}

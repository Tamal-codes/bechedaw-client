import type { Metadata } from "next";
import SellerPurchasesView from "@/components/dashboard/seller/SellerPurchasesView";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "My Purchases",
};

export default async function SellerPurchasesPage() {
  await requireRole(["seller"]);
  return <SellerPurchasesView />;
}

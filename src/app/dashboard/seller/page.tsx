import type { Metadata } from "next";
import SellerOverviewView from "@/components/dashboard/seller/SellerOverviewView";

export const instant = false;

export const metadata: Metadata = {
  title: "Seller Overview",
};

export default function SellerOverviewPage() {
  return <SellerOverviewView />;
}

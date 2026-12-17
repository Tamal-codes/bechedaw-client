import type { Metadata } from "next";
import SampleOverview from "@/components/dashboard/SampleOverview";

export const instant = false;

export const metadata: Metadata = {
  title: "Seller Overview",
};

export default function SellerOverviewPage() {
  return <SampleOverview role="seller" />;
}

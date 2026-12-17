import type { Metadata } from "next";
import SampleOverview from "@/components/dashboard/SampleOverview";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Overview",
};

export default function AdminOverviewPage() {
  return <SampleOverview role="admin" />;
}

import type { Metadata } from "next";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import ListingDetailView from "@/components/listings/ListingDetailView";

export const instant = false;

export const metadata: Metadata = {
  title: "Listing Details",
  description:
    "View item details, seller information and buy securely on Bechedaw.",
};

type ListingDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ListingDetailPage({
  params,
}: ListingDetailPageProps) {
  const { id } = await params;

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <ListingDetailView key={id} listingId={id} />
      </main>
      <Footer />
    </>
  );
}

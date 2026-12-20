import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import ListingsBrowseSkeleton from "@/components/listings/ListingsBrowseSkeleton";
import ListingsBrowseView from "@/components/listings/ListingsBrowseView";

export const metadata: Metadata = {
  title: "Browse Listings",
  description:
    "Browse pre-loved electronics, furniture, fashion and more from sellers on Bechedaw.",
};

export default function ListingsPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<ListingsBrowseSkeleton />}>
          <ListingsBrowseView />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

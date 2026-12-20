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

type ListingsPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

async function ListingsEntry({
  searchParams,
}: Pick<ListingsPageProps, "searchParams">) {
  const params = await searchParams;
  const raw = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = typeof raw === "string" ? raw.trim() : "";

  return <ListingsBrowseView key={query} query={query} />;
}

export default function ListingsPage({ searchParams }: ListingsPageProps) {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<ListingsBrowseSkeleton />}>
          <ListingsEntry searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

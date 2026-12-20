import type { Metadata } from "next";
import { Suspense } from "react";
import CategoryDetailView from "@/components/categories/CategoryDetailView";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import ListingsBrowseSkeleton from "@/components/listings/ListingsBrowseSkeleton";

export const instant = false;

export const metadata: Metadata = {
  title: "Category",
  description:
    "Browse listings in this category from sellers across Bechedaw.",
};

type CategoryDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function CategoryDetailPage({
  params,
}: CategoryDetailPageProps) {
  const { id } = await params;

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<ListingsBrowseSkeleton />}>
          <CategoryDetailView key={id} categoryId={id} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

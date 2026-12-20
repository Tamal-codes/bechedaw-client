import type { Metadata } from "next";
import CategoriesView from "@/components/categories/CategoriesView";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse all categories on Bechedaw — electronics, furniture, fashion, books and more.",
};

export default function CategoriesPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <CategoriesView />
      </main>
      <Footer />
    </>
  );
}

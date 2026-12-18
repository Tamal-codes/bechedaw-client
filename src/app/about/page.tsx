import type { Metadata } from "next";
import AboutCta from "@/components/about/AboutCta";
import AboutHero from "@/components/about/AboutHero";
import AboutValues from "@/components/about/AboutValues";
import AboutWorkflow from "@/components/about/AboutWorkflow";
import ProblemSolution from "@/components/about/ProblemSolution";
import TrustPillars from "@/components/about/TrustPillars";
import WhoItsFor from "@/components/about/WhoItsFor";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover how Bechedaw.com turns community buy-and-sell into a trusted, organised marketplace — verified sellers, moderated listings, secure payments, honest reviews and an AI shopping assistant.",
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 pb-16 sm:pb-20">
        <AboutHero />
        <ProblemSolution />
        <TrustPillars />
        <AboutWorkflow />
        <WhoItsFor />
        <AboutValues />
        <AboutCta />
      </main>
      <Footer />
    </>
  );
}

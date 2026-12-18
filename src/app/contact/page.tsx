import type { Metadata } from "next";
import ContactFaq from "@/components/contact/ContactFaq";
import ContactHero from "@/components/contact/ContactHero";
import ContactSection from "@/components/contact/ContactSection";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with the Bechedaw.com team. Email us at tohidulislamtamal@gmail.com, call 01780319876, or send a message and we'll reply within one business day.",
};

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 pb-16 sm:pb-20">
        <ContactHero />
        <ContactSection />
        <ContactFaq />
      </main>
      <Footer />
    </>
  );
}

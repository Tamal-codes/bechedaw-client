import HeroBanner from "@/components/home/HeroBanner";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChooseBechedaw from "@/components/home/WhyChooseBechedaw";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <HeroBanner />
        <HowItWorks />
        <WhyChooseBechedaw />
      </main>
      <Footer />
    </>
  );
}

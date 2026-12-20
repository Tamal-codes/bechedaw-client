import HeroBanner from "@/components/home/HeroBanner";
import FeaturedListings from "@/components/home/FeaturedListings";
import PopularCategories from "@/components/home/PopularCategories";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChooseBechedaw from "@/components/home/WhyChooseBechedaw";
import CommunityTestimonials from "@/components/home/CommunityTestimonials";
import StartSellingCta from "@/components/home/StartSellingCta";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1 pb-16 sm:pb-20">
        <HeroBanner />
        <FeaturedListings />
        <PopularCategories />
        <HowItWorks />
        <WhyChooseBechedaw />
        <div className="bg-gradient-to-b from-brand-50/80 via-white to-white">
          <CommunityTestimonials />
          <StartSellingCta />
        </div>
      </main>
      <Footer />
    </>
  );
}

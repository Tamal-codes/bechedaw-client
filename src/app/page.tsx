import HeroBanner from "@/components/home/HeroBanner";
import Navbar from "@/components/layout/Navbar";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <HeroBanner />
      </main>
    </>
  );
}

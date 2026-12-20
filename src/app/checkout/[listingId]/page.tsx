import type { Metadata } from "next";
import { redirect } from "next/navigation";
import CheckoutView from "@/components/checkout/CheckoutView";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import { getServerSession } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Secure Checkout",
  description:
    "Review your item, add your delivery details and pay securely via Stripe on Bechedaw.",
};

type CheckoutPageProps = {
  params: Promise<{ listingId: string }>;
};

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { listingId } = await params;
  const session = await getServerSession();

  if (!session?.user) {
    redirect(`/login?next=/checkout/${encodeURIComponent(listingId)}`);
  }

  const user = session.user as {
    id?: string;
    name?: string;
    email?: string;
  };

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <CheckoutView
          key={listingId}
          listingId={listingId}
          viewer={{
            id: typeof user.id === "string" ? user.id : "",
            name: typeof user.name === "string" ? user.name : "",
            email: typeof user.email === "string" ? user.email : "",
          }}
        />
      </main>
      <Footer />
    </>
  );
}

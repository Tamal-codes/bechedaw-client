import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import PaymentOutcomeView from "@/components/payment/PaymentOutcomeView";
import PaymentResultSkeleton from "@/components/payment/PaymentResultSkeleton";

export const metadata: Metadata = {
  title: "Payment failed",
  description: "Your Bechedaw payment could not be completed.",
};

type PaymentFailedPageProps = {
  searchParams: Promise<{ orderId?: string | string[] }>;
};

async function PaymentFailedEntry({
  searchParams,
}: Pick<PaymentFailedPageProps, "searchParams">) {
  const params = await searchParams;
  const orderId = Array.isArray(params.orderId)
    ? params.orderId[0]
    : params.orderId;

  const value =
    typeof orderId === "string" && orderId.trim() ? orderId.trim() : null;

  return (
    <PaymentOutcomeView
      key={value ?? "none"}
      variant="failed"
      orderId={value}
    />
  );
}

export default function PaymentFailedPage({
  searchParams,
}: PaymentFailedPageProps) {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<PaymentResultSkeleton />}>
          <PaymentFailedEntry searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

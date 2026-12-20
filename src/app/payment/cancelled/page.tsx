import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import PaymentOutcomeView from "@/components/payment/PaymentOutcomeView";
import PaymentResultSkeleton from "@/components/payment/PaymentResultSkeleton";

export const metadata: Metadata = {
  title: "Payment cancelled",
  description: "Your Bechedaw checkout was cancelled before payment.",
};

type PaymentCancelledPageProps = {
  searchParams: Promise<{ orderId?: string | string[] }>;
};

async function PaymentCancelledEntry({
  searchParams,
}: Pick<PaymentCancelledPageProps, "searchParams">) {
  const params = await searchParams;
  const orderId = Array.isArray(params.orderId)
    ? params.orderId[0]
    : params.orderId;

  const value =
    typeof orderId === "string" && orderId.trim() ? orderId.trim() : null;

  return (
    <PaymentOutcomeView
      key={value ?? "none"}
      variant="cancelled"
      orderId={value}
    />
  );
}

export default function PaymentCancelledPage({
  searchParams,
}: PaymentCancelledPageProps) {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<PaymentResultSkeleton />}>
          <PaymentCancelledEntry searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

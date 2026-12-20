import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import PaymentResultSkeleton from "@/components/payment/PaymentResultSkeleton";
import PaymentSuccessView from "@/components/payment/PaymentSuccessView";

export const metadata: Metadata = {
  title: "Payment successful",
  description: "Confirming your Bechedaw order payment.",
};

type PaymentSuccessPageProps = {
  searchParams: Promise<{ orderId?: string | string[] }>;
};

async function PaymentSuccessEntry({
  searchParams,
}: Pick<PaymentSuccessPageProps, "searchParams">) {
  const params = await searchParams;
  const orderId = Array.isArray(params.orderId)
    ? params.orderId[0]
    : params.orderId;

  const value =
    typeof orderId === "string" && orderId.trim() ? orderId.trim() : null;

  return <PaymentSuccessView key={value ?? "none"} orderId={value} />;
}

export default function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<PaymentResultSkeleton />}>
          <PaymentSuccessEntry searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

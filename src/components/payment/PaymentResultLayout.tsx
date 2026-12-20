import type { ReactNode } from "react";
import { cn } from "@/lib/format";

type PaymentResultLayoutProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Shared ambient backdrop for the payment result pages (success, failed,
 * cancelled). Server-renderable so it can also wrap Suspense fallbacks.
 */
export default function PaymentResultLayout({
  children,
  className,
}: PaymentResultLayoutProps) {
  return (
    <section className="relative isolate overflow-hidden bg-mist pb-20 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-40 -z-10 size-[34rem] rounded-full bg-brand-200/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 -z-10 size-[30rem] rounded-full bg-brand-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
      />

      <div
        className={cn(
          "relative mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8",
          className,
        )}
      >
        {children}
      </div>
    </section>
  );
}

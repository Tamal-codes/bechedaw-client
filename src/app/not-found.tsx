import {
  ArrowRight,
  Compass,
  Home,
  SearchX,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import { cn } from "@/lib/format";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="relative flex flex-1 items-center overflow-hidden bg-mist px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-brand-200/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-44 -left-32 size-[26rem] rounded-full bg-brand-100/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dot-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_72%)]"
        />

        <div className="relative z-10 mx-auto w-full max-w-2xl">
          <div
            className={cn(
              panelClass,
              "relative overflow-hidden p-6 text-center sm:p-10",
            )}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-brand-50"
            />

            <div className="relative flex flex-col items-center">
              <span className="relative grid size-16 place-items-center rounded-3xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                <SearchX className="size-8" aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-white text-brand-600 shadow-sm ring-1 ring-brand-100"
                >
                  <Sparkles className="size-3" />
                </span>
              </span>

              <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-700">
                404 — Page not found
              </p>

              <h1 className="mt-4 text-balance text-3xl font-semibold leading-tight tracking-[-0.04em] text-ink sm:text-4xl">
                Page not found
              </h1>

              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">
                We looked high and low, but we couldn&apos;t find the page
                you&apos;re after. It may have moved, been removed, or the link
                might have a small typo.
              </p>

              <div className="mt-7 flex w-full flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
                <Link
                  href="/"
                  className={cn(secondaryButtonClass, "w-full sm:w-auto")}
                >
                  <Home className="size-4" aria-hidden="true" />
                  Back to home
                </Link>
                <Link
                  href="/listings"
                  className={cn(primaryButtonClass, "w-full sm:w-auto")}
                >
                  <Compass className="size-4" aria-hidden="true" />
                  Browse listings
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>

              <p className="mt-6 text-xs leading-relaxed text-slate-400">
                Still stuck? Visit our{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-brand-700 underline-offset-2 hover:underline"
                >
                  contact page
                </Link>{" "}
                and we&apos;ll help you find your way.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

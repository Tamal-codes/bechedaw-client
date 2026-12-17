import { ArrowUpRight, Compass, Store } from "lucide-react";
import Link from "next/link";

export default function StartSellingCta() {
  return (
    <section
      aria-labelledby="start-selling-title"
      className="relative isolate pb-14 sm:pb-16 lg:pb-20"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Royal-blue band, styled to match the newsletter panel */}
        <div className="relative isolate overflow-hidden rounded-3xl bg-brand-600 px-6 py-10 shadow-[0_30px_80px_-32px_rgba(11,23,69,0.6)] ring-1 ring-white/10 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full border border-white/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-14 size-52 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 size-56 rounded-full bg-white/5 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 -left-24 size-64 rounded-full bg-brand-400/20 blur-3xl"
          />

          <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85 ring-1 ring-white/15">
                <Store className="size-3.5" aria-hidden="true" />
                Sell on Bechedaw
              </span>
              <h2
                id="start-selling-title"
                className="mt-4 text-balance text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl"
              >
                Ready to start selling?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/75 sm:text-[15px]">
                List your pre-loved items in minutes, reach buyers across your
                neighbourhood and get paid securely through Bechedaw.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
              <Link
                href="/register?role=seller"
                className="group inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-6 text-sm font-semibold text-brand-700 shadow-[0_18px_40px_-18px_rgba(11,23,69,0.55)] transition hover:-translate-y-0.5 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
              >
                Start Selling
                <ArrowUpRight
                  className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/listings"
                className="group inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30"
              >
                <Compass className="size-4 text-brand-100" aria-hidden="true" />
                Explore Listings
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

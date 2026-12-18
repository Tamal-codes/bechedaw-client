import {
  ArrowUpRight,
  ClipboardCheck,
  Compass,
  HeartHandshake,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

const TRUST_POINTS = [
  { label: "Verified sellers", icon: ShieldCheck },
  { label: "Moderated listings", icon: ClipboardCheck },
  { label: "Secure payments", icon: LockKeyhole },
];

export default function AboutCta() {
  return (
    <section
      aria-labelledby="about-cta-title"
      className="relative isolate pb-14 sm:pb-16 lg:pb-20"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Royal-blue band, styled to match the newsletter panel */}
        <div className="relative isolate overflow-hidden rounded-3xl bg-brand-600 px-6 py-12 text-center shadow-[0_30px_80px_-32px_rgba(11,23,69,0.6)] ring-1 ring-white/10 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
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
            className="pointer-events-none absolute -bottom-28 -left-24 size-64 rounded-full bg-brand-400/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-dot-grid-light opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
          />

          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85 ring-1 ring-white/15">
              <HeartHandshake className="size-3.5" aria-hidden="true" />
              Join the community
            </span>
            <h2
              id="about-cta-title"
              className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.03em] text-white sm:text-4xl"
            >
              Your next great find is closer than you think.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-[15px]">
              Whether you&apos;re clearing out a cupboard or hunting for a
              bargain, Bechedaw makes buying and selling pre-loved simple, safe
              and local.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/register?role=seller"
                className="group inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-6 text-sm font-semibold text-brand-700 shadow-[0_18px_40px_-18px_rgba(11,23,69,0.55)] transition hover:-translate-y-0.5 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
              >
                Start Selling
                <ArrowUpRight
                  className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/listings"
                className="group inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30 sm:w-auto"
              >
                <Compass className="size-4 text-brand-100" aria-hidden="true" />
                Explore Listings
              </Link>
            </div>

            <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-white/75">
              {TRUST_POINTS.map((point) => (
                <li key={point.label} className="inline-flex items-center gap-1.5">
                  <point.icon
                    className="size-3.5 text-brand-100"
                    aria-hidden="true"
                  />
                  {point.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { motion, type Variants } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Compass,
  Headphones,
  MapPin,
  Search,
  ShieldCheck,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const STATS = [
  { value: "12k+", label: "Live listings" },
  { value: "8.4k", label: "Members" },
  { value: "4.9/5", label: "Seller rating" },
];

const STAGGER: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};

const ITEM: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
};

const float = (distance: number, duration: number, delay = 0) => ({
  y: [0, -distance, 0],
  transition: {
    duration,
    repeat: Infinity,
    ease: "easeInOut" as const,
    delay,
  },
});

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-mist">
      {/* Ambient blue backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-44 size-[38rem] rounded-full bg-brand-200/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-56 -left-40 size-[34rem] rounded-full bg-brand-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-grid opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_78%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6 lg:px-8 lg:pb-32 lg:pt-20">
        <div className="grid items-center gap-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 xl:gap-20">
          {/* Copy */}
          <motion.div
            initial="hidden"
            animate="show"
            variants={STAGGER}
            className="relative z-10 max-w-xl"
          >
            <motion.div variants={ITEM}>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 py-1.5 pl-2 pr-3.5 text-xs font-semibold text-brand-800 shadow-sm backdrop-blur">
                <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-white">
                  <ShieldCheck className="size-3" aria-hidden="true" />
                </span>
                Verified sellers · Moderated listings
              </span>
            </motion.div>

            <motion.h1
              variants={ITEM}
              className="mt-6 text-balance text-[2.65rem] font-semibold leading-[1.02] tracking-[-0.045em] text-ink sm:text-6xl lg:text-[4.1rem]"
            >
              Pre-loved finds,
              <br />
              <span className="relative inline-block text-brand-600">
                close to home.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 14"
                  fill="none"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-3 w-full text-brand-300 sm:h-3.5"
                >
                  <path
                    d="M3 10.5C64 4.5 132 3 190 6.5C234 9 274 9.5 317 5.5"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </motion.h1>

            <motion.p
              variants={ITEM}
              className="mt-7 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg"
            >
              Bechedaw turns your neighbourhood into a trusted marketplace —
              quality second-hand goods, honest prices and secure payments from
              verified sellers.
            </motion.p>

            {/* Search widget */}
            <motion.form
              variants={ITEM}
              action="/listings"
              method="get"
              role="search"
              className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-[0_24px_60px_-28px_rgba(11,23,69,0.4)] ring-1 ring-slate-900/5 sm:flex-row sm:items-center"
            >
              <label className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-3.5 py-2.5 transition focus-within:bg-slate-50 sm:py-0">
                <Search
                  className="size-[18px] shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <span className="sr-only">Search listings</span>
                <input
                  type="search"
                  name="search"
                  placeholder="Phones, furniture…"
                  className="w-full min-w-0 bg-transparent text-sm font-medium text-ink outline-none placeholder:font-normal placeholder:text-slate-400"
                />
              </label>

              <span
                aria-hidden="true"
                className="hidden h-7 w-px bg-slate-200 sm:block"
              />

              <label className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 transition focus-within:bg-slate-50 sm:w-24 sm:py-0 xl:w-32">
                <MapPin
                  className="size-[18px] shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <span className="sr-only">Location</span>
                <input
                  type="text"
                  name="location"
                  placeholder="Dhaka"
                  className="w-full min-w-0 bg-transparent text-sm font-medium text-ink outline-none placeholder:font-normal placeholder:text-slate-400"
                />
              </label>

              <button
                type="submit"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 active:scale-[0.99]"
              >
                <Search className="size-4 sm:hidden" aria-hidden="true" />
                <span>Search</span>
                <ArrowRight
                  className="hidden size-4 transition group-hover:translate-x-0.5 sm:block"
                  aria-hidden="true"
                />
              </button>
            </motion.form>

            {/* Calls to action */}
            <motion.div
              variants={ITEM}
              className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Link
                href="/register?role=seller"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-600 px-6 text-sm font-semibold text-white shadow-xl shadow-brand-600/25 transition hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-brand-600/35"
              >
                Start Selling
                <ArrowUpRight
                  className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/listings"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-brand-200 hover:text-brand-700"
              >
                <Compass className="size-4 text-brand-600" aria-hidden="true" />
                Explore Listings
              </Link>
            </motion.div>

            {/* Trust stats */}
            <motion.dl
              variants={ITEM}
              className="mt-10 grid max-w-md grid-cols-3 gap-3 border-t border-slate-200/80 pt-6"
            >
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="block text-2xl font-semibold tracking-tight text-ink">
                      {stat.value}
                    </span>
                    <span className="mt-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
                      {stat.label}
                    </span>
                  </dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>

          {/* Visual */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.9,
              ease: [0.22, 1, 0.36, 1],
              delay: 0.12,
            }}
            className="relative mx-auto w-full max-w-lg lg:max-w-none"
          >
            {/* Tilted backing card + decorative ring */}
            <div
              aria-hidden="true"
              className="absolute -inset-4 -z-10 rotate-2 rounded-[3rem] bg-brand-600/10"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-8 -left-8 -z-10 size-28 rounded-full border border-dashed border-brand-300/70"
            />

            <div className="relative rounded-[2.2rem] border border-white bg-white p-2.5 shadow-card">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-brand-100">
                <Image
                  src="/banner/banner.png"
                  alt="A bright living room filled with pre-owned finds — a laptop, smartphone, headphones, guitar, books and furniture ready to be bought and sold on Bechedaw."
                  fill
                  preload
                  sizes="(min-width: 1024px) 46vw, (min-width: 640px) 80vw, 92vw"
                  className="object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-brand-950/35 via-brand-950/0 to-brand-950/0"
                />

                {/* Live activity pill */}
                <div
                  aria-hidden="true"
                  className="absolute bottom-4 left-4 hidden items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-ink shadow-sm backdrop-blur sm:flex"
                >
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                  </span>
                  24 new listings today
                </div>
              </div>
            </div>

            {/* Floating: verified seller */}
            <motion.div
              aria-hidden="true"
              animate={float(7, 6)}
              className="absolute -left-3 top-7 z-20 sm:-left-7 sm:top-10"
            >
              <div className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/95 px-3.5 py-3 shadow-xl shadow-brand-950/10 backdrop-blur">
                <div className="relative">
                  <div className="grid size-10 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                    AR
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-white">
                    <BadgeCheck className="size-4 text-emerald-500" />
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink">
                    Verified seller
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                    4.9
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    · 128 reviews
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Sticker: savings */}
            <div
              aria-hidden="true"
              className="absolute -right-2 -top-5 z-20 rotate-6 rounded-2xl bg-brand-600 px-3.5 py-2 text-white shadow-lg shadow-brand-600/30 sm:-right-4"
            >
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/75">
                Save up to
              </p>
              <p className="text-lg font-semibold leading-none">70%</p>
            </div>

            {/* Floating: sample listing */}
            <motion.div
              aria-hidden="true"
              animate={float(6, 7, 0.6)}
              className="absolute -bottom-6 -right-1 z-20 w-[15.5rem] sm:-right-6"
            >
              <div className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/95 p-3 shadow-xl shadow-brand-950/10 backdrop-blur">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <Headphones className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-ink">
                    Sony WH-1000XM4
                  </span>
                  <span className="mt-0.5 block text-[10px] text-slate-500">
                    Like new · Dhaka
                  </span>
                  <span className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-sm font-semibold text-brand-700">
                      ৳18,500
                    </span>
                    <span className="text-[10px] text-slate-400 line-through">
                      ৳24,000
                    </span>
                  </span>
                </span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

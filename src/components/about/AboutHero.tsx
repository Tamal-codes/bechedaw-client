"use client";

import { motion, type Variants } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  ClipboardCheck,
  Compass,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const STATS = [
  { value: "12k+", label: "Live listings" },
  { value: "8.4k", label: "Community members" },
  { value: "4.9/5", label: "Seller rating" },
  { value: "100%", label: "Verified sellers" },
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

export default function AboutHero() {
  return (
    <section
      aria-labelledby="about-hero-title"
      className="relative overflow-hidden bg-mist"
    >
      {/* Ambient blue backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-44 size-[38rem] rounded-full bg-brand-200/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-72 size-[34rem] rounded-full bg-brand-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-grid opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_72%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
        {/* Centered editorial intro */}
        <motion.div
          initial="hidden"
          animate="show"
          variants={STAGGER}
          className="mx-auto max-w-3xl text-center"
        >
          <motion.div variants={ITEM}>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 py-1.5 pl-2 pr-3.5 text-xs font-semibold text-brand-800 shadow-sm backdrop-blur">
              <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-white">
                <Sparkles className="size-3" aria-hidden="true" />
              </span>
              About Bechedaw
            </span>
          </motion.div>

          <motion.h1
            id="about-hero-title"
            variants={ITEM}
            className="mt-6 text-balance text-[2.6rem] font-semibold leading-[1.03] tracking-[-0.045em] text-ink sm:text-6xl lg:text-[4.15rem]"
          >
            Second-hand finds,
            <br />
            <span className="relative inline-block text-brand-600">
              first-class trust.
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
            className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg"
          >
            Bechedaw.com is a community marketplace where neighbours buy and
            sell pre-loved goods. We replace the chaos of scattered
            social-media groups with one trusted, organised space — verified
            sellers, moderated listings and secure payments.
          </motion.p>

          <motion.div
            variants={ITEM}
            className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <Link
              href="/register?role=seller"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-600 px-6 text-sm font-semibold text-white shadow-xl shadow-brand-600/25 transition hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-brand-600/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/25"
            >
              Start Selling
              <ArrowUpRight
                className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/listings"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-brand-200 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/15"
            >
              <Compass className="size-4 text-brand-600" aria-hidden="true" />
              Explore Listings
            </Link>
          </motion.div>
        </motion.div>

        {/* Wide community visual */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{
            duration: 0.9,
            ease: [0.22, 1, 0.36, 1],
            delay: 0.18,
          }}
          className="relative mx-auto mt-14 w-full max-w-5xl sm:mt-16 lg:mt-20"
        >
          {/* Tilted backing card + decorative ring */}
          <div
            aria-hidden="true"
            className="absolute -inset-3 -z-10 rotate-1 rounded-[3rem] bg-brand-600/10 sm:-inset-4"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-9 -left-7 -z-10 size-28 rounded-full border border-dashed border-brand-300/70"
          />

          <div className="relative rounded-[2.2rem] border border-white bg-white p-2.5 shadow-card">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-brand-100 sm:aspect-[16/9]">
              <Image
                src="/banner/banner.png"
                alt="A bright living room filled with pre-loved finds — a laptop, smartphone, headphones, guitar, books and furniture ready to be bought and sold on Bechedaw."
                fill
                preload
                sizes="(min-width: 1280px) 1024px, (min-width: 640px) 90vw, 94vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-brand-950/45 via-brand-950/0 to-brand-950/0"
              />

              {/* Compact mobile trust pill */}
              <div
                aria-hidden="true"
                className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-ink shadow-sm backdrop-blur sm:hidden"
              >
                <ClipboardCheck className="size-3.5 text-brand-600" />
                Moderated listings · Secure payments
              </div>
            </div>
          </div>

          {/* Floating: seller approved */}
          <motion.div
            aria-hidden="true"
            animate={float(6, 6)}
            className="absolute left-3 top-4 z-20 sm:-left-6 sm:top-8"
          >
            <div className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/95 px-3.5 py-3 shadow-xl shadow-brand-950/10 backdrop-blur">
              <div className="relative">
                <div className="grid size-10 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                  AR
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-white">
                  <BadgeCheck className="size-4 text-brand-600" />
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold text-ink">
                  Seller approved
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Checked by admin · 4.9 rating
                </p>
              </div>
            </div>
          </motion.div>

          {/* Sticker: rooted in Dhaka */}
          <div
            aria-hidden="true"
            className="absolute -top-4 right-3 z-20 rotate-6 rounded-2xl bg-brand-600 px-3.5 py-2 text-white shadow-lg shadow-brand-600/30 sm:-right-4 sm:-top-5"
          >
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-white/75">
              Rooted in
            </p>
            <p className="text-lg font-semibold leading-none">Dhaka</p>
          </div>

          {/* Floating: moderated listings */}
          <motion.div
            aria-hidden="true"
            animate={float(5, 7, 0.5)}
            className="absolute -bottom-5 -right-4 z-20 hidden sm:block sm:-bottom-6 sm:-right-6"
          >
            <div className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/95 px-3.5 py-3 shadow-xl shadow-brand-950/10 backdrop-blur">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-100">
                <ClipboardCheck className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-ink">
                  Listings moderated
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Quality checked before going live
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Community stats */}
        <motion.dl
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.32 }}
          className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white bg-slate-200/70 shadow-soft sm:mt-16 sm:grid-cols-4"
        >
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col-reverse bg-white/90 px-5 py-6 text-center backdrop-blur sm:px-6"
            >
              <dt className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
                {stat.label}
              </dt>
              <dd className="text-3xl font-semibold tracking-[-0.04em] text-ink">
                {stat.value}
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}

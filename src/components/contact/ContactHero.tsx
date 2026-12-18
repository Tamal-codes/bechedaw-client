"use client";

import { motion, type Variants } from "framer-motion";
import { Clock, MessagesSquare, ShieldCheck, Sparkles } from "lucide-react";

const HIGHLIGHTS = [
  { icon: Clock, label: "Replies within 1 business day" },
  { icon: MessagesSquare, label: "Buying, selling & order help" },
  { icon: ShieldCheck, label: "Your details stay private" },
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

export default function ContactHero() {
  return (
    <section
      aria-labelledby="contact-hero-title"
      className="relative isolate overflow-hidden bg-mist pb-28 pt-12 sm:pb-32 sm:pt-16 lg:pb-36 lg:pt-20"
    >
      {/* Ambient blue backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-44 size-[38rem] rounded-full bg-brand-200/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-16 size-[32rem] rounded-full bg-brand-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-grid opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <motion.div
        initial="hidden"
        animate="show"
        variants={STAGGER}
        className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8"
      >
        <motion.div variants={ITEM}>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 py-1.5 pl-2 pr-3.5 text-xs font-semibold text-brand-800 shadow-sm backdrop-blur">
            <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-white">
              <Sparkles className="size-3" aria-hidden="true" />
            </span>
            Contact Bechedaw
          </span>
        </motion.div>

        <motion.h1
          id="contact-hero-title"
          variants={ITEM}
          className="mt-6 text-balance text-[2.45rem] font-semibold leading-[1.04] tracking-[-0.045em] text-ink sm:text-6xl lg:text-[4rem]"
        >
          Say hello.
          <br />
          <span className="relative inline-block text-brand-600">
            We&apos;re here to help.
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
          Whether you&apos;re hunting for your first pre-loved find, opening a
          seller storefront or need a hand with an order, the Bechedaw team is
          only a message away.
        </motion.p>

        <motion.ul
          variants={ITEM}
          className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs font-medium text-slate-600"
        >
          {HIGHLIGHTS.map((highlight) => (
            <li key={highlight.label} className="inline-flex items-center gap-1.5">
              <highlight.icon
                className="size-3.5 text-brand-600"
                aria-hidden="true"
              />
              {highlight.label}
            </li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
}

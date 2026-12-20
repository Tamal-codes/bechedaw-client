"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Clock,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect, type FormEvent } from "react";
import { Logo } from "@/components/ui/Logo";
import {
  getPublicCategories,
  type PublicCategory,
} from "@/lib/services/public";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const SUPPORT_LINKS = [
  { label: "Become a Seller", href: "/register?role=seller" },
  { label: "Help Center", href: "/contact" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Refund Policy", href: "/terms#orders-and-refunds" },
];

const CONTACT_DETAILS = [
  {
    icon: MapPin,
    label: "Dhanmondi 27, Dhaka 1209, Bangladesh",
    href: null,
  },
  {
    icon: Mail,
    label: "tohidulislamtamal@gmail.com",
    href: "mailto:tohidulislamtamal@gmail.com",
  },
  {
    icon: Phone,
    label: "01780319876",
    href: "tel:+8801780319876",
  },
];

/** Brand glyphs (Simple Icons paths). The X mark is the new logo, not the old bird. */
const SOCIALS = [
  {
    label: "Bechedaw on X",
    href: "#",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    label: "Bechedaw on Facebook",
    href: "#",
    path: "M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z",
  },
  {
    label: "Bechedaw on Instagram",
    href: "#",
    path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.162 6.162 6.162 6.162-2.759 6.162-6.162-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z",
  },
  {
    label: "Bechedaw on LinkedIn",
    href: "#",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [categoriesStatus, setCategoriesStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");

  useEffect(() => {
    let cancelled = false;

    getPublicCategories()
      .then((items) => {
        if (cancelled) return;
        setCategories(items.slice(0, 5));
        setCategoriesStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setCategoriesStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
  };

  return (
    <footer className="relative isolate bg-brand-950 text-white">
      {/* Ambient blue glow + dotted texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-24 -top-16 size-[30rem] rounded-full bg-brand-600/25 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 size-[26rem] rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute inset-0 bg-dot-grid opacity-30" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Newsletter card — overlaps the section above */}
        <div className="relative z-10 -mt-14 overflow-hidden rounded-[2rem] bg-brand-600 px-6 py-9 shadow-[0_30px_80px_-32px_rgba(11,23,69,0.6)] ring-1 ring-white/10 sm:-mt-20 sm:px-10 sm:py-10 lg:px-12">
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

          <div className="relative grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85 ring-1 ring-white/15">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Bechedaw Weekly
              </span>
              <h2 className="mt-4 text-balance text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                Fresh finds, straight to your inbox.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75">
                Weekly picks from your neighbourhood, price drops on saved
                items and early access to new listings. No spam — ever.
              </p>
            </div>

            <div>
              <AnimatePresence mode="wait" initial={false}>
                {subscribed ? (
                  <motion.div
                    key="subscribed"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    role="status"
                    className="flex items-start gap-3 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-brand-600">
                      <Check className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        You&apos;re on the list!
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/70">
                        Look out for the first Bechedaw Weekly in your inbox.
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubscribe}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                  >
                    <label htmlFor="footer-newsletter-email" className="sr-only">
                      Email address
                    </label>
                    <div className="flex flex-col gap-2 rounded-2xl bg-white p-1.5 shadow-lg shadow-brand-950/20 sm:flex-row sm:items-center sm:rounded-full">
                      <div className="flex flex-1 items-center gap-2.5 px-3.5">
                        <Mail
                          className="size-4 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                        <input
                          id="footer-newsletter-email"
                          type="email"
                          name="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="you@example.com"
                          className="h-11 w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
                        />
                      </div>
                      <button
                        type="submit"
                        className="group inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700 sm:w-auto"
                      >
                        Subscribe
                        <ArrowUpRight
                          className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                    <p className="mt-3 flex items-center gap-1.5 text-[11px] text-white/65">
                      <ShieldCheck className="size-3.5" aria-hidden="true" />
                      We only send the good stuff. Unsubscribe anytime.
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Main footer columns */}
        <div className="grid gap-12 pb-14 pt-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:pt-20">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-3">
            <Logo variant="light" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
              Your neighbourhood&apos;s trusted marketplace for pre-loved
              goods. Verified sellers, moderated listings and secure payments
              — so every find feels like a good find.
            </p>

            <div className="mt-6 flex items-center gap-2.5">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="grid size-10 place-items-center rounded-full bg-white/[0.06] text-white/70 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-brand-600 hover:text-white hover:ring-brand-500"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="size-4"
                  >
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/65">
              <ShieldCheck
                className="size-3.5 text-emerald-400"
                aria-hidden="true"
              />
              Verified sellers · Moderated listings
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
              Quick Links
            </h3>
            <ul className="mt-5 space-y-3">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="w-fit text-sm text-white/65 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
              Categories
            </h3>
            <ul className="mt-5 space-y-3">
              {categoriesStatus === "loading" ? (
                Array.from({ length: 4 }, (_, index) => (
                  <li
                    key={index}
                    aria-hidden="true"
                    className="h-4 w-28 animate-pulse rounded-full bg-white/10"
                  />
                ))
              ) : categoriesStatus === "error" ? (
                <li className="text-sm text-white/55">
                  Categories are unavailable right now.
                </li>
              ) : categories.length === 0 ? (
                <li className="text-sm text-white/55">No categories yet.</li>
              ) : (
                categories.map((category) => (
                  <li key={category._id}>
                    <Link
                      href={`/categories/${encodeURIComponent(category._id)}`}
                      className="block w-fit max-w-full truncate text-sm text-white/65 transition hover:text-white"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))
              )}
              <li>
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-brand-300 transition hover:text-white"
                >
                  All categories
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & legal */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
              Support
            </h3>
            <ul className="mt-5 space-y-3">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="w-fit text-sm text-white/65 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="sm:col-span-2 lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
              Get in Touch
            </h3>
            <ul className="mt-5 space-y-4">
              {CONTACT_DETAILS.map((detail) => (
                <li key={detail.label} className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-brand-300 ring-1 ring-white/10">
                    <detail.icon className="size-4" aria-hidden="true" />
                  </span>
                  {detail.href ? (
                    <a
                      href={detail.href}
                      className="pt-2 text-sm text-white/70 transition hover:text-white"
                    >
                      {detail.label}
                    </a>
                  ) : (
                    <span className="pt-2 text-sm leading-relaxed text-white/70">
                      {detail.label}
                    </span>
                  )}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-3.5">
              <Clock
                className="mt-0.5 size-4 shrink-0 text-brand-300"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-white/60">
                Support hours
                <span className="mt-0.5 block font-medium text-white/80">
                  Sat–Thu · 9:00 AM – 8:00 PM (GMT+6)
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 text-xs text-white/45 md:flex-row">
          <p>© 2026 Bechedaw.com. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/terms" className="transition hover:text-white">
              Terms
            </Link>
            <Link href="/privacy" className="transition hover:text-white">
              Privacy
            </Link>
            <Link href="/contact" className="transition hover:text-white">
              Help
            </Link>
            <span
              aria-hidden="true"
              className="hidden h-3 w-px bg-white/15 sm:block"
            />
            <span className="inline-flex items-center gap-1.5 text-white/55">
              <Lock className="size-3.5" aria-hidden="true" />
              Secure payments via Stripe &amp; SSLCommerz
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

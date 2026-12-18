import {
  ArrowUpRight,
  PackageCheck,
  PackagePlus,
  ShieldCheck,
  Sparkles,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

type Step = {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
  iconTone: string;
};

const STEPS: Step[] = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Sign up as a Buyer in seconds, or choose \u201cI want to Sell\u201d to apply as a Seller. Our admin team reviews every seller before approval.",
    icon: UserPlus,
    iconTone: "bg-brand-50 text-brand-600 ring-brand-100",
  },
  {
    number: "02",
    title: "List it or find it",
    description:
      "Approved sellers add photos, price, condition and location. Buyers search and filter to find the right match \u2014 every listing is checked before it goes live.",
    icon: PackagePlus,
    iconTone: "bg-violet-50 text-violet-600 ring-violet-100",
  },
  {
    number: "03",
    title: "Pay securely",
    description:
      "Click Buy Now and pay through a verified payment gateway. We confirm the transaction on our servers and create your order with a clear status timeline.",
    icon: ShieldCheck,
    iconTone: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  },
  {
    number: "04",
    title: "Receive & review",
    description:
      "The seller ships or hands over the item. Once you confirm delivery, rate your seller to help the community shop with confidence.",
    icon: PackageCheck,
    iconTone: "bg-amber-50 text-amber-600 ring-amber-100",
  },
];

export default function AboutWorkflow() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="about-workflow-title"
      className="relative isolate scroll-mt-24 overflow-hidden bg-white pb-16 pt-14 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20"
    >
      {/* Subtle top wash so the section blends out of the tinted pillars */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-gradient-to-b from-brand-50/70 via-brand-50/20 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-16 -z-10 size-96 rounded-full bg-brand-100/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 shadow-sm backdrop-blur">
            <Sparkles className="size-3.5" aria-hidden="true" />
            How Bechedaw works
          </span>
          <h2
            id="about-workflow-title"
            className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
          >
            From spare room to new home, in four steps.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            A clear, guided path for every buyer and seller — with a quality
            check built in at every stage.
          </p>
        </div>

        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {STEPS.map((step) => {
            const Icon = step.icon;

            return (
              <li key={step.number} className="flex">
                <article className="group relative flex h-full w-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_18px_50px_-36px_rgba(11,23,69,0.35)] transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-8 -top-8 size-24 rounded-full bg-brand-100/40 blur-2xl transition duration-300 group-hover:scale-125"
                  />

                  <div className="relative flex items-center justify-between gap-3">
                    <span
                      aria-hidden="true"
                      className={`grid size-12 shrink-0 place-items-center rounded-2xl ring-1 ring-inset transition duration-300 group-hover:scale-105 ${step.iconTone}`}
                    >
                      <Icon className="size-[22px]" strokeWidth={2} />
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                      Step {step.number}
                    </span>
                  </div>

                  <h3 className="relative mt-6 text-balance text-lg font-semibold leading-snug tracking-[-0.02em] text-ink">
                    {step.title}
                  </h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-slate-600">
                    {step.description}
                  </p>
                </article>
              </li>
            );
          })}
        </ol>

        {/* Built-in quality check note */}
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-brand-100 bg-brand-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="flex items-start gap-3 text-[13px] leading-relaxed text-slate-600 sm:items-center">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white text-brand-600 ring-1 ring-brand-100">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <span>
              <span className="font-semibold text-ink">
                Quality check built in:
              </span>{" "}
              seller applications and every new listing are reviewed by an admin
              before they appear on the marketplace.
            </span>
          </p>
          <Link
            href="/listings"
            className="group inline-flex h-10 shrink-0 items-center justify-center gap-1.5 self-start rounded-full bg-white px-4 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 transition hover:-translate-y-0.5 hover:bg-brand-600 hover:text-white hover:ring-brand-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/20 sm:self-auto"
          >
            Browse listings
            <ArrowUpRight
              className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

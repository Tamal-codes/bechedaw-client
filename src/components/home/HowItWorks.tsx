import {
  PackageCheck,
  PackagePlus,
  ShieldCheck,
  Sparkles,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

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
      "Sign up in under a minute as a Buyer to shop pre-loved finds, or as a Seller to open your own storefront.",
    icon: UserPlus,
    iconTone: "bg-brand-50 text-brand-600 ring-brand-100",
  },
  {
    number: "02",
    title: "List your product or browse listings",
    description:
      "Snap a few photos and add the details to list an item — or explore verified listings to discover something you love.",
    icon: PackagePlus,
    iconTone: "bg-violet-50 text-violet-600 ring-violet-100",
  },
  {
    number: "03",
    title: "Complete a secure transaction",
    description:
      "Complete checkout securely through Bechedaw with protected payments and a clear order timeline from purchase to delivery.",
    icon: ShieldCheck,
    iconTone: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  },
  {
    number: "04",
    title: "Receive your product and leave a review",
    description:
      "Confirm delivery when your item arrives, then leave a review to help the community shop with confidence.",
    icon: PackageCheck,
    iconTone: "bg-amber-50 text-amber-600 ring-amber-100",
  },
];

export default function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-title"
      className="relative isolate overflow-hidden bg-white pb-32 pt-6 sm:pb-40 sm:pt-10 lg:pb-48 lg:pt-12"
    >
      {/* Subtle top wash so the section blends out of the hero */}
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
           How to use
          </span>
          <h2
            id="how-it-works-title"
            className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
          >
            How Bechedaw works
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            From your first sign-up to your final review, buying and selling
            pre-loved goods takes just four simple steps.
          </p>
        </div>

        <ol className="mt-14 grid list-none grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const isLast = index === STEPS.length - 1;

            return (
              <li key={step.number} className="group relative flex">
                <div className="flex w-full flex-col">
                  {/* Step number row + desktop connector line */}
                  <div className="relative z-10 flex h-11 items-center">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-600 text-xs font-bold tracking-[0.06em] text-white shadow-[0_12px_26px_-12px_rgba(29,78,245,0.85)] ring-4 ring-white">
                      <span className="sr-only">Step </span>
                      {step.number}
                    </span>
                    {!isLast ? (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-11 -right-6 top-1/2 hidden h-px -translate-y-1/2 bg-gradient-to-r from-brand-300 via-brand-200 to-brand-300 lg:block"
                      />
                    ) : null}
                  </div>

                  <article className="relative -mt-5 flex flex-1 flex-col rounded-3xl border border-slate-200/80 bg-white p-6 pt-10 shadow-[0_18px_50px_-36px_rgba(11,23,69,0.35)] transition duration-300 group-hover:-translate-y-1 group-hover:border-brand-200 group-hover:shadow-soft">
                    <span
                      aria-hidden="true"
                      className={`mb-5 grid size-12 place-items-center rounded-2xl ring-1 ring-inset transition duration-300 group-hover:scale-[1.04] ${step.iconTone}`}
                    >
                      <Icon className="size-[22px]" strokeWidth={2} />
                    </span>

                    <h3 className="text-balance text-base font-semibold leading-snug tracking-[-0.015em] text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-500">
                      {step.description}
                    </p>
                  </article>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

import {
  BadgeCheck,
  Bot,
  ChartColumn,
  Check,
  ClipboardCheck,
  LockKeyhole,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react";

type Pillar = {
  title: string;
  description: string;
  icon: LucideIcon;
  iconTone: string;
  glow: string;
};

const PILLARS: Pillar[] = [
  {
    title: "Verified Sellers",
    description:
      "Every seller is reviewed and approved by an admin before they can list a single item, so you know who you're buying from.",
    icon: BadgeCheck,
    iconTone: "bg-brand-50 text-brand-600 ring-brand-100",
    glow: "bg-brand-200/50",
  },
  {
    title: "Moderated Listings",
    description:
      "New listings are checked by our team before going live, keeping descriptions, conditions and photos honest.",
    icon: ClipboardCheck,
    iconTone: "bg-violet-50 text-violet-600 ring-violet-100",
    glow: "bg-violet-200/50",
  },
  {
    title: "Smarter Discovery",
    description:
      "Advanced search, category browsing and filters for price, condition and location get you to the right find faster.",
    icon: SlidersHorizontal,
    iconTone: "bg-sky-50 text-sky-600 ring-sky-100",
    glow: "bg-sky-200/50",
  },
  {
    title: "Secure Payments",
    description:
      "Checkout is protected through verified payment gateways, with a clear order timeline from paid to delivered.",
    icon: LockKeyhole,
    iconTone: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    glow: "bg-emerald-200/50",
  },
  {
    title: "Reviews & Trust Scores",
    description:
      "Buyers rate sellers after completed orders, turning real feedback into the rating-based trust scores you shop by.",
    icon: Star,
    iconTone: "bg-amber-50 text-amber-600 ring-amber-100",
    glow: "bg-amber-200/50",
  },
  {
    title: "Admin Oversight & Analytics",
    description:
      "Admins manage users, approve sellers and listings, and monitor platform health with live analytics and reports.",
    icon: ChartColumn,
    iconTone: "bg-rose-50 text-rose-600 ring-rose-100",
    glow: "bg-rose-200/50",
  },
];

const ASSISTANT_PICKS = [
  {
    title: "iPhone 12 · 128GB",
    meta: "Like new · Verified seller",
    price: "৳28,500",
  },
  {
    title: "iPhone 11 · 64GB",
    meta: "Refurbished · Verified seller",
    price: "৳24,000",
  },
];

const ASSISTANT_POINTS = [
  "Grounded in real listings — never invented",
  "Understands budget, location and condition",
  "Answers FAQs about buying, selling and payments",
];

export default function TrustPillars() {
  return (
    <section
      aria-labelledby="about-pillars-title"
      className="relative isolate overflow-hidden bg-gradient-to-b from-white via-brand-50/40 to-brand-50/70 pb-16 pt-14 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20"
    >
      {/* Soft texture + ambient colour */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid opacity-30 [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-36 top-20 -z-10 size-[26rem] rounded-full bg-brand-200/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-16 -z-10 size-[24rem] rounded-full bg-violet-200/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 shadow-sm backdrop-blur">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Built on trust
            </span>
            <h2
              id="about-pillars-title"
              className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
            >
              Everything a trusted marketplace needs.
            </h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-slate-600 lg:pb-1 lg:text-right">
            From who gets to sell to how you pay, every part of Bechedaw is
            designed to make second-hand shopping feel safe, simple and
            genuinely local.
          </p>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;

            return (
              <li key={pillar.title} className="flex">
                <article className="group relative flex h-full w-full flex-col overflow-hidden rounded-[1.75rem] border border-white/90 bg-white/85 p-6 shadow-[0_20px_50px_-36px_rgba(11,23,69,0.3)] ring-1 ring-slate-200/70 backdrop-blur-sm transition duration-300 hover:-translate-y-1.5 hover:border-brand-200/80 hover:bg-white hover:shadow-[0_30px_60px_-34px_rgba(29,78,245,0.35)] lg:p-7">
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-10 -top-10 size-28 rounded-full blur-2xl transition duration-300 group-hover:scale-125 ${pillar.glow}`}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-brand-400 to-transparent opacity-0 transition duration-300 group-hover:opacity-100"
                  />
                  <Icon
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="pointer-events-none absolute -bottom-4 -right-3 size-24 text-brand-950/[0.04] transition duration-300 group-hover:-rotate-3 group-hover:scale-110 group-hover:text-brand-600/[0.08]"
                  />

                  <div className="relative flex h-full flex-col">
                    <span
                      aria-hidden="true"
                      className={`grid size-12 shrink-0 place-items-center rounded-2xl ring-1 ring-inset transition duration-300 group-hover:scale-105 ${pillar.iconTone}`}
                    >
                      <Icon className="size-6" strokeWidth={1.9} />
                    </span>

                    <h3 className="mt-5 text-balance text-lg font-semibold leading-snug tracking-[-0.02em] text-ink">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {pillar.description}
                    </p>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        {/* AI shopping assistant spotlight */}
        <div className="relative isolate mt-6 overflow-hidden rounded-[2rem] bg-brand-950 px-6 py-10 text-white shadow-[0_36px_90px_-40px_rgba(11,23,69,0.7)] ring-1 ring-brand-900 sm:px-10 sm:py-12 lg:mt-8 lg:px-12 lg:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-32 size-[26rem] rounded-full bg-brand-600/35 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-20 size-[22rem] rounded-full bg-brand-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-dot-grid-light opacity-35 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
          />

          <div className="relative grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85 ring-1 ring-white/15">
                <Bot className="size-3.5 text-brand-200" aria-hidden="true" />
                Bechedaw Assistant
              </span>
              <h3 className="mt-5 text-balance text-2xl font-semibold leading-tight tracking-[-0.03em] text-white sm:text-3xl">
                Describe what you need. We&apos;ll find it in plain words.
              </h3>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/70 sm:text-[15px]">
                Tell our AI shopping assistant what you&apos;re hunting for —
                like &ldquo;a used iPhone under ৳30,000 in Dhaka&rdquo; — and it
                recommends matching listings from the real marketplace, explains
                conditions and pricing, and answers your buying and selling
                questions along the way.
              </p>

              <ul className="mt-7 space-y-3">
                {ASSISTANT_POINTS.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-sm text-white/80"
                  >
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
                      <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            {/* Chat preview */}
            <div aria-hidden="true" className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-3 -z-10 rotate-2 rounded-[2.25rem] bg-brand-600/25 blur-xl" />
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/[0.07] p-4 shadow-2xl shadow-brand-950/50 backdrop-blur sm:p-5">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/30">
                      <Bot className="size-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Bechedaw Assistant
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/60">
                        <span className="relative flex size-1.5">
                          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
                        </span>
                        Online · reads real listings
                      </p>
                    </div>
                  </div>
                  <Sparkles className="size-4 shrink-0 text-brand-300" />
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex justify-end">
                    <p className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-600 px-4 py-2.5 text-sm leading-relaxed text-white shadow-lg shadow-brand-600/20">
                      I need a used iPhone under ৳30,000 in Dhaka.
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-xl bg-white/10 text-brand-200 ring-1 ring-white/15">
                      <Bot className="size-4" />
                    </span>
                    <div className="min-w-0 max-w-[88%] rounded-2xl rounded-bl-md bg-white p-3.5 text-ink shadow-xl shadow-brand-950/30">
                      <p className="text-sm leading-relaxed text-slate-700">
                        Here are two verified listings in Dhaka that fit your
                        budget:
                      </p>
                      <ul className="mt-3 space-y-2">
                        {ASSISTANT_PICKS.map((pick) => (
                          <li
                            key={pick.title}
                            className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200/70"
                          >
                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
                              <Smartphone className="size-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-semibold text-ink">
                                {pick.title}
                              </span>
                              <span className="block text-[10px] leading-relaxed text-slate-500">
                                {pick.meta}
                              </span>
                            </span>
                            <span className="shrink-0 text-xs font-semibold text-brand-700">
                              {pick.price}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
                        Want me to compare battery health or show similar
                        Android options?
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] py-1.5 pl-4 pr-1.5">
                  <span className="flex-1 truncate text-xs text-white/45">
                    Ask about anything on Bechedaw…
                  </span>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-brand-700">
                    <Send className="size-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

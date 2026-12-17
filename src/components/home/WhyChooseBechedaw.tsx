import {
  BadgeCheck,
  Bot,
  ClipboardCheck,
  LockKeyhole,
  MessagesSquare,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

type Benefit = {
  title: string;
  description: string;
  icon: LucideIcon;
  iconTone: string;
  glow: string;
};

const BENEFITS: Benefit[] = [
  {
    title: "Verified Sellers",
    description:
      "Every seller is checked before they can list, so you always know who you're buying from.",
    icon: BadgeCheck,
    iconTone: "bg-brand-50 text-brand-600 ring-brand-100",
    glow: "bg-brand-200/50",
  },
  {
    title: "Moderated Listings",
    description:
      "Our team reviews listings to keep descriptions honest and items genuine.",
    icon: ClipboardCheck,
    iconTone: "bg-violet-50 text-violet-600 ring-violet-100",
    glow: "bg-violet-200/50",
  },
  {
    title: "Secure Payments",
    description:
      "Pay safely through Bechedaw with protected checkout and a clear order timeline.",
    icon: LockKeyhole,
    iconTone: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    glow: "bg-emerald-200/50",
  },
  {
    title: "Community Reviews",
    description:
      "Real feedback from real buyers helps you choose with confidence.",
    icon: MessagesSquare,
    iconTone: "bg-amber-50 text-amber-600 ring-amber-100",
    glow: "bg-amber-200/50",
  },
  {
    title: "AI Shopping Assistant",
    description:
      "Tell us what you're looking for and get smart, personalised picks in seconds.",
    icon: Bot,
    iconTone: "bg-rose-50 text-rose-600 ring-rose-100",
    glow: "bg-rose-200/50",
  },
];

export default function WhyChooseBechedaw() {
  return (
    <section
      aria-labelledby="why-bechedaw-title"
      className="relative isolate overflow-hidden bg-gradient-to-b from-white via-brand-50/50 to-brand-50/80 pb-32 pt-10 sm:pb-40 sm:pt-12 lg:pb-44 lg:pt-14"
    >
      {/* Soft texture + ambient color so the section feels distinct from the white steps above */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid opacity-30 [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_78%,transparent)]"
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
              id="why-bechedaw-title"
              className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
            >
              Why choose Bechedaw
            </h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-slate-600 lg:pb-1 lg:text-right">
            Every detail — from who can sell to how you pay — is designed to
            make second-hand shopping feel safe, simple and genuinely local.
          </p>
        </div>

        <ul className="mt-12 flex flex-wrap justify-center gap-5 lg:mt-14">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <li
                key={benefit.title}
                className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.834rem)] xl:w-[calc(20%-1rem)]"
              >
                <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-white/90 bg-white/85 p-5 shadow-[0_20px_50px_-36px_rgba(11,23,69,0.3)] ring-1 ring-slate-200/70 backdrop-blur-sm transition duration-300 hover:-translate-y-1.5 hover:border-brand-200/80 hover:bg-white hover:shadow-[0_30px_60px_-34px_rgba(29,78,245,0.35)] xl:p-6">
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -right-10 -top-10 size-28 rounded-full blur-2xl transition duration-300 group-hover:scale-125 ${benefit.glow}`}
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
                    className={`grid size-12 shrink-0 place-items-center rounded-2xl ring-1 ring-inset transition duration-300 group-hover:scale-105 ${benefit.iconTone}`}
                  >
                    <Icon className="size-6" strokeWidth={1.9} />
                  </span>

                  <h3 className="mt-5 text-base font-semibold leading-snug tracking-[-0.015em] text-ink xl:min-h-[2.75rem]">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    {benefit.description}
                  </p>
                </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

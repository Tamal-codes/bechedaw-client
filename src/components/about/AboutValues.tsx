import {
  BadgeCheck,
  HeartHandshake,
  Leaf,
  Mail,
  MapPin,
  Users,
  type LucideIcon,
} from "lucide-react";

type Value = {
  number: string;
  tag: string;
  title: string;
  description: string;
  icon: LucideIcon;
  iconTone: string;
};

const VALUES: Value[] = [
  {
    number: "01",
    tag: "Trust",
    title: "Trust is earned, not assumed.",
    description:
      "We verify sellers, moderate listings and publish honest reviews — because a marketplace only works when neighbours can rely on each other.",
    icon: BadgeCheck,
    iconTone: "bg-brand-50 text-brand-600 ring-brand-100",
  },
  {
    number: "02",
    tag: "Community",
    title: "Local first, always.",
    description:
      "We\u2019re rooted in Dhaka and built for community life: nearby sellers, clear locations and finds that don\u2019t need a cross-country courier.",
    icon: Users,
    iconTone: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  },
  {
    number: "03",
    tag: "Circular",
    title: "Good things deserve a second life.",
    description:
      "Every pre-owned purchase keeps useful things in use, saves money and supports neighbours who sell with care.",
    icon: Leaf,
    iconTone: "bg-amber-50 text-amber-600 ring-amber-100",
  },
];

export default function AboutValues() {
  return (
    <section
      id="our-values"
      aria-labelledby="about-values-title"
      className="relative isolate scroll-mt-24 overflow-hidden bg-gradient-to-b from-brand-50/60 via-white to-white pb-16 pt-14 sm:pb-20 sm:pt-16 lg:pb-20 lg:pt-20"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
          {/* Intro */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 shadow-sm backdrop-blur">
              <HeartHandshake className="size-3.5" aria-hidden="true" />
              What we believe
            </span>
            <h2
              id="about-values-title"
              className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
            >
              Good things deserve a second life — and a fair marketplace.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
              Bechedaw started with a simple observation: our neighbourhoods are
              full of quality things people no longer use, and full of people
              looking for them. What was missing wasn&apos;t supply or demand —
              it was trust.
            </p>

            <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(11,23,69,0.35)] sm:p-6">
              <div className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100"
                >
                  <MapPin className="size-5" strokeWidth={1.9} />
                </span>
                <div>
                  <h3 className="text-base font-semibold tracking-[-0.015em] text-ink">
                    Rooted in Dhaka, built for community
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    From our home in Dhanmondi we&apos;re building a marketplace
                    that makes local buying and selling feel personal again.
                  </p>
                  <a
                    href="mailto:tohidulislamtamal@gmail.com"
                    className="mt-3 inline-flex items-center gap-1.5 break-all rounded-full text-sm font-semibold text-brand-700 transition hover:text-brand-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/20"
                  >
                    <Mail className="size-4 shrink-0" aria-hidden="true" />
                    tohidulislamtamal@gmail.com
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Values list */}
          <ol className="space-y-4">
            {VALUES.map((value) => {
              const Icon = value.icon;

              return (
                <li key={value.number}>
                  <article className="group relative flex gap-4 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(11,23,69,0.35)] transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft sm:gap-5 sm:p-7">
                    <span
                      aria-hidden="true"
                      className={`grid size-12 shrink-0 place-items-center rounded-2xl ring-1 ring-inset transition duration-300 group-hover:scale-105 ${value.iconTone}`}
                    >
                      <Icon className="size-6" strokeWidth={1.9} />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                        {value.number} · {value.tag}
                      </p>
                      <h3 className="mt-1.5 text-balance text-lg font-semibold leading-snug tracking-[-0.02em] text-ink">
                        {value.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {value.description}
                      </p>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

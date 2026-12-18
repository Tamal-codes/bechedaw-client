import {
  ArrowUpRight,
  Check,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

type Audience = {
  role: string;
  title: string;
  description: string;
  icon: LucideIcon;
  iconTone: string;
  glow: string;
  checkTone: string;
  perks: string[];
  cta: { label: string; href: string };
};

const AUDIENCES: Audience[] = [
  {
    role: "Buyers",
    title: "Discover pre-loved gems, close to home.",
    description:
      "Browse a curated, moderated marketplace and buy with confidence from sellers the community trusts.",
    icon: ShoppingBag,
    iconTone: "bg-brand-50 text-brand-600 ring-brand-100",
    glow: "bg-brand-200/50",
    checkTone: "bg-brand-50 text-brand-600",
    perks: [
      "Advanced search & smart filters",
      "Save favourites to your wishlist",
      "Secure checkout & order tracking",
      "Rate sellers after delivery",
    ],
    cta: { label: "Explore listings", href: "/listings" },
  },
  {
    role: "Sellers",
    title: "Turn things you\u2019ve outgrown into income.",
    description:
      "Apply as a seller, get approved by our team, and run your storefront from one simple dashboard.",
    icon: Store,
    iconTone: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    glow: "bg-emerald-200/50",
    checkTone: "bg-emerald-50 text-emerald-600",
    perks: [
      "Verified seller badge & profile",
      "List items with photos, price & condition",
      "Orders, revenue & listing insights",
      "Reviews that build your reputation",
    ],
    cta: { label: "Become a seller", href: "/register?role=seller" },
  },
  {
    role: "Admins",
    title: "Keep the marketplace clear, fair and safe.",
    description:
      "Oversee every part of Bechedaw with moderation tools and analytics that surface what matters.",
    icon: ShieldCheck,
    iconTone: "bg-violet-50 text-violet-600 ring-violet-100",
    glow: "bg-violet-200/50",
    checkTone: "bg-violet-50 text-violet-600",
    perks: [
      "Approve sellers & moderate listings",
      "Manage users, orders & transactions",
      "Oversee reviews and resolve issues",
      "Platform-wide analytics & reports",
    ],
    cta: { label: "Read our values", href: "#our-values" },
  },
];

export default function WhoItsFor() {
  return (
    <section
      aria-labelledby="about-audience-title"
      className="relative isolate overflow-hidden bg-gradient-to-b from-white via-mist to-brand-50/60 pb-16 pt-14 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid opacity-30 [mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-24 -z-10 size-[24rem] rounded-full bg-brand-200/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-10 -z-10 size-[22rem] rounded-full bg-violet-200/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 shadow-sm backdrop-blur">
            <Users className="size-3.5" aria-hidden="true" />
            Who it&apos;s for
          </span>
          <h2
            id="about-audience-title"
            className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
          >
            One community, three roles.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            Bechedaw works because every role has a clear part to play —
            shoppers discover, sellers earn, and admins keep the marketplace
            fair.
          </p>
        </div>

        <ul className="mt-12 grid gap-5 md:grid-cols-3 lg:mt-14 lg:gap-6">
          {AUDIENCES.map((audience) => {
            const Icon = audience.icon;
            const isAnchor = audience.cta.href.startsWith("#");
            const ctaClassName =
              "group/link inline-flex h-10 items-center gap-1.5 rounded-full bg-brand-50 px-4 text-sm font-semibold text-brand-700 ring-1 ring-brand-100 transition hover:-translate-y-0.5 hover:bg-brand-600 hover:text-white hover:ring-brand-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/20";

            return (
              <li key={audience.role} className="flex">
                <article className="group relative flex h-full w-full flex-col overflow-hidden rounded-[2rem] border border-white bg-white/90 p-6 shadow-[0_24px_60px_-40px_rgba(11,23,69,0.35)] ring-1 ring-slate-200/70 backdrop-blur-sm transition duration-300 hover:-translate-y-1.5 hover:border-brand-200/70 hover:bg-white hover:shadow-[0_32px_70px_-38px_rgba(29,78,245,0.4)] sm:p-7">
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-12 -top-12 size-32 rounded-full blur-2xl transition duration-300 group-hover:scale-125 ${audience.glow}`}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-brand-400 to-transparent opacity-0 transition duration-300 group-hover:opacity-100"
                  />

                  <div className="relative flex items-center justify-between gap-3">
                    <span
                      aria-hidden="true"
                      className={`grid size-12 shrink-0 place-items-center rounded-2xl ring-1 ring-inset transition duration-300 group-hover:scale-105 ${audience.iconTone}`}
                    >
                      <Icon className="size-6" strokeWidth={1.9} />
                    </span>
                    <span className="rounded-full bg-slate-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 ring-1 ring-slate-200/80">
                      {audience.role}
                    </span>
                  </div>

                  <h3 className="relative mt-6 text-balance text-xl font-semibold leading-snug tracking-[-0.025em] text-ink">
                    {audience.title}
                  </h3>
                  <p className="relative mt-3 text-sm leading-relaxed text-slate-600">
                    {audience.description}
                  </p>

                  <div
                    aria-hidden="true"
                    className="relative mt-6 h-px w-full bg-gradient-to-r from-slate-200 via-slate-100 to-transparent"
                  />

                  <div className="relative mt-5 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                      What you can do
                    </p>
                    <ul className="mt-3.5 space-y-2.5">
                      {audience.perks.map((perk) => (
                        <li
                          key={perk}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-600"
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${audience.checkTone}`}
                          >
                            <Check className="size-3" strokeWidth={2.5} />
                          </span>
                          {perk}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="relative mt-7">
                    {isAnchor ? (
                      <a href={audience.cta.href} className={ctaClassName}>
                        {audience.cta.label}
                        <ArrowUpRight
                          className="size-4 transition group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <Link href={audience.cta.href} className={ctaClassName}>
                        {audience.cta.label}
                        <ArrowUpRight
                          className="size-4 transition group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        <p className="mx-auto mt-8 flex max-w-2xl items-start justify-center gap-2 text-center text-xs leading-relaxed text-slate-500 sm:items-center">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-brand-600 sm:mt-0"
            aria-hidden="true"
          />
          Every account is role-based — buyers shop, approved sellers sell, and
          admins keep the platform fair.
        </p>
      </div>
    </section>
  );
}

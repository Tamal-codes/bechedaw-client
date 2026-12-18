import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  EyeOff,
  Lightbulb,
  LockKeyhole,
  MessagesSquare,
  SearchX,
  ShieldAlert,
  SlidersHorizontal,
  Wallet,
  type LucideIcon,
} from "lucide-react";

type Shift = {
  oldTitle: string;
  oldDescription: string;
  oldIcon: LucideIcon;
  newTitle: string;
  newDescription: string;
  newIcon: LucideIcon;
};

const SHIFTS: Shift[] = [
  {
    oldTitle: "No trust or verification",
    oldDescription:
      "Buyers can't tell who is genuine, what condition an item is really in, or whether a seller will follow through.",
    oldIcon: ShieldAlert,
    newTitle: "Admin-approved sellers",
    newDescription:
      "Every seller is reviewed and approved before listing, so you always know who you're buying from.",
    newIcon: BadgeCheck,
  },
  {
    oldTitle: "No structured search",
    oldDescription:
      "Finding a specific item at the right price means scrolling endless posts and refreshing threads.",
    oldIcon: SearchX,
    newTitle: "Smart, structured discovery",
    newDescription:
      "Search by title, filter by category, condition, price and location, and sort listings the way you shop.",
    newIcon: SlidersHorizontal,
  },
  {
    oldTitle: "No secure payment",
    oldDescription:
      "Cash meetups and manual transfers leave both sides exposed, and orders are hard to track or prove.",
    oldIcon: Wallet,
    newTitle: "Protected online payments",
    newDescription:
      "Pay through verified payment gateways and follow every order — from payment confirmed to delivered.",
    newIcon: LockKeyhole,
  },
  {
    oldTitle: "No accountability",
    oldDescription:
      "Unmoderated posts and invisible transactions make fraud hard to spot and disputes even harder to settle.",
    oldIcon: EyeOff,
    newTitle: "Reviews, moderation & oversight",
    newDescription:
      "Buyer ratings build seller trust scores while admins moderate listings and keep an eye on the whole platform.",
    newIcon: MessagesSquare,
  },
];

export default function ProblemSolution() {
  return (
    <section
      id="our-story"
      aria-labelledby="about-story-title"
      className="relative isolate scroll-mt-24 overflow-hidden bg-white pb-16 pt-14 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20"
    >
      {/* Soft fade from the hero's mist background into white */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-48 bg-gradient-to-b from-mist to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 shadow-sm backdrop-blur">
            <Lightbulb className="size-3.5" aria-hidden="true" />
            Why we built Bechedaw
          </span>
          <h2
            id="about-story-title"
            className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
          >
            From group-chat chaos to a marketplace you can trust.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            Social-media buy-and-sell groups connect neighbours, but they were
            never built for safe shopping. Bechedaw was — with structure,
            verification and accountability at every step.
          </p>
        </div>

        <ol className="mx-auto mt-12 max-w-5xl space-y-4 sm:mt-14 sm:space-y-5">
          {SHIFTS.map((shift) => {
            const OldIcon = shift.oldIcon;
            const NewIcon = shift.newIcon;

            return (
              <li key={shift.oldTitle}>
                <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr] md:gap-4">
                  {/* The old way */}
                  <article className="flex h-full items-start gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5 sm:p-6">
                    <span
                      aria-hidden="true"
                      className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-slate-400 ring-1 ring-slate-200/80"
                    >
                      <OldIcon className="size-5" strokeWidth={1.9} />
                    </span>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                        The old way
                      </p>
                      <h3 className="mt-1.5 text-base font-semibold leading-snug tracking-[-0.015em] text-slate-700">
                        {shift.oldTitle}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-500">
                        {shift.oldDescription}
                      </p>
                    </div>
                  </article>

                  {/* Transition marker */}
                  <span
                    aria-hidden="true"
                    className="mx-auto grid size-9 shrink-0 place-items-center self-center rounded-full bg-brand-600 text-white shadow-[0_10px_24px_-10px_rgba(29,78,245,0.9)] ring-4 ring-brand-50"
                  >
                    <ArrowDown className="size-4 md:hidden" />
                    <ArrowRight className="hidden size-4 md:block" />
                  </span>

                  {/* The Bechedaw way */}
                  <article className="group relative flex h-full items-start gap-4 overflow-hidden rounded-2xl border border-brand-200/80 bg-white p-5 shadow-[0_18px_45px_-32px_rgba(29,78,245,0.45)] ring-1 ring-brand-100/60 transition duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-[0_24px_55px_-32px_rgba(29,78,245,0.5)] sm:p-6">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-8 -top-8 size-24 rounded-full bg-brand-100/60 blur-2xl transition duration-300 group-hover:scale-125"
                    />
                    <span
                      aria-hidden="true"
                      className="relative grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100"
                    >
                      <NewIcon className="size-5" strokeWidth={1.9} />
                    </span>
                    <div className="relative">
                      <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-600">
                        <span className="size-1.5 rounded-full bg-brand-600" />
                        The Bechedaw way
                      </p>
                      <h3 className="mt-1.5 text-base font-semibold leading-snug tracking-[-0.015em] text-ink">
                        {shift.newTitle}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {shift.newDescription}
                      </p>
                    </div>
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

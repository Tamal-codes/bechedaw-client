import {
  BadgeCheck,
  Check,
  CreditCard,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import type { ComponentType, ReactNode } from "react";

type AuthVariant = "login" | "register";

type AuthShellProps = {
  variant: AuthVariant;
  children: ReactNode;
};

type Feature = {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
};

type Step = {
  number: string;
  title: string;
  description: string;
};

const PANEL_COPY: Record<
  AuthVariant,
  {
    eyebrow: string;
    title: ReactNode;
    description: string;
    imagePill: string;
    imageAlt: string;
  }
> = {
  login: {
    eyebrow: "Welcome back",
    title: (
      <>
        Good finds are{" "}
        <span className="text-brand-300">closer than you think.</span>
      </>
    ),
    description:
      "Log in to manage your orders, saved finds and seller tools — all from one calm, secure place.",
    imagePill: "12k+ live listings",
    imageAlt:
      "A bright living room filled with pre-owned furniture, electronics and books.",
  },
  register: {
    eyebrow: "Join the community",
    title: (
      <>
        Give good things a{" "}
        <span className="text-brand-300">second story.</span>
      </>
    ),
    description:
      "Create a free account to shop pre-loved finds — or open a seller account and turn things you no longer need into someone else's great find.",
    imagePill: "Verified sellers · Secure payments",
    imageAlt:
      "A bright living room filled with pre-owned furniture, electronics and books ready to be bought and sold on Bechedaw.",
  },
};

const LOGIN_FEATURES: Feature[] = [
  {
    icon: ShieldCheck,
    title: "Verified sellers",
    description: "Every seller is reviewed before they can list.",
  },
  {
    icon: CreditCard,
    title: "Secure payments",
    description: "Check out safely through trusted payment gateways.",
  },
  {
    icon: BadgeCheck,
    title: "Moderated listings",
    description: "Only approved items make it to the marketplace.",
  },
];

const REGISTER_STEPS: Step[] = [
  {
    number: "01",
    title: "Create your account",
    description: "Add your details and a profile photo. It takes under a minute.",
  },
  {
    number: "02",
    title: "Choose Buy or Sell",
    description:
      "Buyers start right away. Sellers are reviewed by our admin team.",
  },
  {
    number: "03",
    title: "Trade with confidence",
    description:
      "Secure payments, moderated listings and honest community reviews.",
  },
];

function BrandPanel({ variant }: { variant: AuthVariant }) {
  const copy = PANEL_COPY[variant];

  return (
    <aside className="relative isolate flex h-full flex-col overflow-hidden bg-brand-950 p-6 text-white sm:p-8 lg:p-10">
      {/* Ambient brand backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 -z-10 size-80 rounded-full bg-brand-600/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-24 -z-10 size-80 rounded-full bg-brand-500/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid-light opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 -z-10 size-72 rounded-full border border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 -z-10 size-44 rounded-full border border-white/10"
      />

      <div className="relative">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80 backdrop-blur">
          <Sparkles className="size-3.5 text-brand-300" aria-hidden="true" />
          {copy.eyebrow}
        </span>

        <h2 className="mt-5 max-w-lg text-balance text-[2rem] font-semibold leading-[1.06] tracking-[-0.04em] sm:text-[2.35rem] lg:text-[2.65rem]">
          {copy.title}
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65 sm:text-[15px]">
          {copy.description}
        </p>
      </div>

      {variant === "login" ? (
        <ul className="relative mt-7 space-y-3.5">
          {LOGIN_FEATURES.map((feature) => (
            <li key={feature.title} className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-brand-300">
                <feature.icon className="size-4" />
              </span>
              <span>
                <span className="block text-sm font-medium text-white">
                  {feature.title}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-white/60">
                  {feature.description}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <ol className="relative mt-7 space-y-3.5">
          {REGISTER_STEPS.map((step) => (
            <li key={step.number} className="flex items-start gap-3">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.06] font-mono text-[11px] font-semibold text-brand-300"
                aria-hidden="true"
              >
                {step.number}
              </span>
              <span>
                <span className="block text-sm font-medium text-white">
                  {step.title}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-white/60">
                  {step.description}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}

      <div className="relative mt-8 hidden sm:block lg:mt-auto lg:pt-10">
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-white/10 bg-brand-900 shadow-2xl shadow-brand-950/40 lg:aspect-[16/10]">
          <Image
            src="/banner/banner.png"
            alt={copy.imageAlt}
            fill
            sizes="(min-width: 1280px) 460px, (min-width: 1024px) 36vw, 85vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-brand-950/75 via-brand-950/5 to-transparent"
          />
          <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-ink shadow-sm">
              <span className="grid size-4 place-items-center rounded-full bg-brand-600 text-white">
                <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />
              </span>
              {copy.imagePill}
            </span>
            <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-brand-950/40 px-2.5 py-1.5 text-[10px] font-medium text-white/80 backdrop-blur sm:inline-flex">
              <span
                className="size-1.5 rounded-full bg-emerald-400"
                aria-hidden="true"
              />
              Community trusted
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function AuthFormSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading form…</span>
      <div className="h-4 w-28 animate-pulse rounded-full bg-brand-100" />
      <div className="mt-4 h-10 w-3/4 animate-pulse rounded-xl bg-slate-100" />
      <div className="mt-3 h-4 w-full animate-pulse rounded-full bg-slate-100" />
      <div className="mt-1.5 h-4 w-2/3 animate-pulse rounded-full bg-slate-100" />
      <div className="mt-8 space-y-4">
        <div className="h-[4.5rem] animate-pulse rounded-2xl bg-slate-100/80" />
        <div className="h-[4.5rem] animate-pulse rounded-2xl bg-slate-100/80" />
        <div className="h-[4.5rem] animate-pulse rounded-2xl bg-slate-100/80" />
        <div className="h-12 animate-pulse rounded-full bg-slate-100" />
      </div>
    </div>
  );
}

export default function AuthShell({ variant, children }: AuthShellProps) {
  return (
    <section className="relative isolate overflow-hidden bg-mist px-4 pb-32 pt-8 sm:px-6 sm:pb-36 sm:pt-12 lg:px-8 lg:pb-40 lg:pt-14">
      {/* Page backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-28 -z-10 size-[32rem] rounded-full bg-brand-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 -z-10 size-[28rem] rounded-full bg-brand-100/80 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />

      <div className="mx-auto max-w-6xl">
        <div className="relative rounded-[2rem] border border-white bg-white p-2 shadow-card ring-1 ring-brand-950/5 sm:rounded-[2.5rem] sm:p-2.5">
          <div className="grid overflow-hidden rounded-[1.6rem] sm:rounded-[2rem] lg:grid-cols-[0.94fr_1.06fr]">
            <BrandPanel variant={variant} />
            <div className="flex items-center bg-white px-5 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
              <div className="mx-auto w-full max-w-[29rem]">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

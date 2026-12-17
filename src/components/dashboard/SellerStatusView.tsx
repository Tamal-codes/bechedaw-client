"use client";

import {
  ArrowRight,
  CheckCircle2,
  Clock,
  LifeBuoy,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Store,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import PageHeader from "@/components/dashboard/PageHeader";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import StatusBadge from "@/components/dashboard/StatusBadge";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { getMySellerApplication } from "@/lib/services/user";
import { cn } from "@/lib/format";

function UnderReviewIllustration() {
  return (
    <svg
      viewBox="0 0 320 230"
      role="img"
      aria-label="Illustration of a seller application document being reviewed by our team"
      className="mx-auto h-auto w-full max-w-[300px]"
    >
      <defs>
        <linearGradient id="seller-review-doc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#eff4ff" />
        </linearGradient>
      </defs>
      <circle cx="160" cy="118" r="98" fill="#eff4ff" />
      <circle cx="262" cy="52" r="18" fill="#dde7ff" />
      <circle cx="54" cy="182" r="12" fill="#c2d4ff" />
      <circle cx="276" cy="170" r="7" fill="#dde7ff" />

      <g transform="rotate(-5 160 116)">
        <rect
          x="104"
          y="38"
          width="124"
          height="156"
          rx="16"
          fill="url(#seller-review-doc)"
          stroke="#99b7ff"
          strokeWidth="2"
        />
        <rect x="122" y="62" width="54" height="11" rx="5.5" fill="#1d4ef5" />
        <rect x="122" y="86" width="86" height="8" rx="4" fill="#c2d4ff" />
        <rect x="122" y="102" width="68" height="8" rx="4" fill="#c2d4ff" />
        <rect x="122" y="118" width="78" height="8" rx="4" fill="#dde7ff" />
        <rect x="122" y="134" width="56" height="8" rx="4" fill="#dde7ff" />
        <rect
          x="122"
          y="156"
          width="46"
          height="22"
          rx="8"
          fill="#eff4ff"
          stroke="#c2d4ff"
        />
      </g>

      <circle
        cx="214"
        cy="132"
        r="34"
        fill="#ffffff"
        fillOpacity="0.94"
        stroke="#1d4ef5"
        strokeWidth="6"
      />
      <circle cx="214" cy="132" r="21" fill="#eff4ff" />
      <path
        d="M190 156 L168 180"
        stroke="#1d4ef5"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M206 132 L212 139 L224 125"
        stroke="#1d4ef5"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      <g transform="translate(230 30)">
        <circle
          cx="20"
          cy="20"
          r="22"
          fill="#fffbeb"
          stroke="#fbbf24"
          strokeWidth="2"
        />
        <circle
          cx="20"
          cy="20"
          r="14.5"
          fill="#ffffff"
          stroke="#f59e0b"
          strokeWidth="3"
        />
        <path
          d="M20 12 V21 L26 25"
          stroke="#d97706"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>

      <g transform="translate(44 38)">
        <rect
          x="0"
          y="0"
          width="54"
          height="26"
          rx="13"
          fill="#ffffff"
          stroke="#c2d4ff"
        />
        <circle cx="14" cy="13" r="4" fill="#1d4ef5" />
        <rect x="24" y="9" width="20" height="8" rx="4" fill="#dde7ff" />
      </g>
    </svg>
  );
}

const NEXT_STEPS = [
  {
    icon: MessageSquareText,
    title: "We review your details",
    description:
      "Our team checks your business name, description and uploaded NID or trade document.",
  },
  {
    icon: ShieldCheck,
    title: "Your storefront is approved",
    description:
      "Once approved, seller tools unlock automatically and you'll be able to create listings.",
  },
  {
    icon: Store,
    title: "Start selling",
    description:
      "Open your seller dashboard, list your first item and start receiving orders from buyers nearby.",
  },
];

export default function SellerStatusView({
  status,
  displayName,
}: {
  status: "pending" | "rejected";
  displayName: string;
}) {
  const firstName = displayName.trim().split(/\s+/)[0] || "there";
  const [reasonState, setReasonState] = useState<
    { state: "loading" } | { state: "done"; reason: string | null }
  >({ state: "loading" });

  useEffect(() => {
    if (status !== "rejected") return;

    let cancelled = false;

    getMySellerApplication()
      .then((result) => {
        if (cancelled) return;
        const reason = result.data?.rejectionReason?.trim();
        setReasonState({ state: "done", reason: reason || null });
      })
      .catch(() => {
        if (cancelled) return;
        setReasonState({ state: "done", reason: null });
      });

    return () => {
      cancelled = true;
    };
  }, [status]);

  if (status === "rejected") {
    const loadingReason = reasonState.state === "loading";
    const reason = reasonState.state === "done" ? reasonState.reason : null;

    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Seller application"
          title="We couldn't approve your seller application yet"
          description="Your seller tools stay locked until an application is approved. Review the feedback below, update your details and apply again when you're ready."
        />

        <section className={cn(panelClass, "overflow-hidden")}>
          <div className="flex flex-col gap-5 border-b border-slate-100 p-5 sm:flex-row sm:items-start sm:p-7">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
              <XCircle className="size-7" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <StatusBadge status="rejected" kind="seller" label="Application rejected" />
              <h2 className="mt-3 text-lg font-semibold tracking-[-0.025em] text-ink">
                Hi {firstName}, here&apos;s what happened
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">
                Our review team looked over your application and couldn&apos;t
                approve it this time. Your buyer account is unaffected.
              </p>

              <div className="mt-5 rounded-2xl border border-rose-100 bg-rose-50/60 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-500">
                  Reason from the review team
                </p>
                {loadingReason ? (
                  <div className="mt-2.5 space-y-2" role="status" aria-label="Loading rejection reason">
                    <Skeleton className="h-3.5 w-full rounded-lg bg-rose-100/80" />
                    <Skeleton className="h-3.5 w-4/5 rounded-lg bg-rose-100/80" />
                  </div>
                ) : (
                  <p className="mt-2 text-sm leading-relaxed text-rose-900">
                    {reason ??
                      "We couldn't verify the business details or document you submitted. Make sure your business name, description and NID/trade document are clear and match each other before re-applying."}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
            <div className="rounded-2xl bg-slate-50/70 p-4 ring-1 ring-slate-100">
              <p className="text-xs font-semibold text-ink">Before you re-apply</p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-500">
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand-500" aria-hidden="true" />
                  Use a clear photo of your NID, trade licence or business document.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand-500" aria-hidden="true" />
                  Describe what you sell in a few honest, specific sentences.
                </li>
                <li className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand-500" aria-hidden="true" />
                  Double-check that photos and details match the items you plan to list.
                </li>
              </ul>
            </div>
            <div className="flex flex-col justify-center gap-2.5 rounded-2xl bg-brand-50/60 p-4 ring-1 ring-brand-100/80">
              <p className="text-xs leading-relaxed text-slate-600">
                Ready with updated details? Send a fresh application and our team
                will take another look.
              </p>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Link
                  href="/dashboard/user/become-seller"
                  className={cn(primaryButtonClass, "w-full sm:w-auto")}
                >
                  Re-apply for a seller account
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <a
                  href="mailto:support@bechedaw.com?subject=Seller%20application%20appeal"
                  className={cn(secondaryButtonClass, "w-full sm:w-auto")}
                >
                  <LifeBuoy className="size-4" aria-hidden="true" />
                  Appeal
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Seller application"
        title="Your storefront is almost ready"
        description={`Thanks for applying, ${firstName}. Your application is in — our team is reviewing your details before unlocking your seller tools.`}
      />

      <section className={cn(panelClass, "overflow-hidden")}>
        <div className="grid items-center gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
          <div className="order-2 lg:order-1">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200/80 bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-800">
              <Clock className="size-3.5" aria-hidden="true" />
              Under review
            </span>
            <h2 className="mt-4 text-balance text-2xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[1.75rem]">
              We&apos;re checking your application
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-500">
              Seller accounts are reviewed by a real person to keep Bechedaw.com
              safe for buyers. Most applications are reviewed within{" "}
              <span className="font-semibold text-ink">1-2 business days</span>.
              You&apos;ll receive a notification as soon as there&apos;s an
              update.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <StatusBadge status="pending" kind="seller" label="Seller status: pending" />
              <span className="text-xs text-slate-400">
                No further action needed right now
              </span>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-brand-50/70 p-4 ring-1 ring-brand-100/70">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-700">
                  While you wait
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  You can keep browsing and buying as usual. Your buyer
                  dashboard, orders and wishlist are all still available.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50/80 p-4 ring-1 ring-slate-100">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Need to change something?
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Email{" "}
                  <a
                    href="mailto:support@bechedaw.com?subject=Seller%20application%20update"
                    className="font-semibold text-brand-700 underline-offset-2 hover:underline"
                  >
                    support@bechedaw.com
                  </a>{" "}
                  and quote the name on your application.
                </p>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative overflow-hidden rounded-3xl border border-brand-100 bg-gradient-to-br from-brand-50 via-white to-brand-100/60 p-6 sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-dot-grid opacity-50"
              />
              <div className="relative">
                <UnderReviewIllustration />
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/50 p-5 sm:p-8">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-brand-600" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-ink">
              What happens next
            </h3>
          </div>
          <ol className="mt-4 grid gap-4 md:grid-cols-3">
            {NEXT_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.title}
                  className="relative rounded-2xl border border-slate-200/80 bg-white p-4"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                      Step {index + 1}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-ink">
                    {step.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {step.description}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </div>
  );
}

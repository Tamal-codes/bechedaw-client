"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  LoaderCircle,
  MessageSquareText,
  Package,
  ShieldCheck,
  Sparkles,
  Store,
  Wallet,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import DemoDataNotice from "@/components/dashboard/DemoDataNotice";
import ErrorState from "@/components/dashboard/ErrorState";
import { TextAreaField, TextField } from "@/components/dashboard/FormField";
import ImageUploadField from "@/components/dashboard/ImageUploadField";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { cn, formatDate } from "@/lib/format";
import {
  getMySellerApplication,
  submitSellerApplication,
} from "@/lib/services/user";
import type { SellerApplication } from "@/lib/types/user";

const BUSINESS_NAME_MIN = 3;
const BUSINESS_NAME_MAX = 80;
const DESCRIPTION_MIN = 20;
const DESCRIPTION_MAX = 1000;

type SellerFormValues = {
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
};

type SellerFormErrors = Partial<Record<keyof SellerFormValues, string>>;

const SELLER_BENEFITS = [
  {
    icon: Store,
    title: "Your own storefront dashboard",
    description: "Track listings, sales and revenue from one calm place.",
  },
  {
    icon: Package,
    title: "Listings buyers can trust",
    description:
      "Every listing is reviewed so shoppers feel confident buying from you.",
  },
  {
    icon: Wallet,
    title: "Flexible payouts",
    description:
      "Get paid through bKash, Nagad or bank transfer once orders complete.",
  },
  {
    icon: MessageSquareText,
    title: "Reviews that build reputation",
    description:
      "Collect honest feedback from delivered orders and stand out nearby.",
  },
] as const;

const APPROVAL_STEPS = [
  {
    title: "Send your application",
    description:
      "Share your business name, what you sell and a clear NID or trade document.",
  },
  {
    title: "We review your details",
    description:
      "A real person checks everything — most applications take 1–2 business days.",
  },
  {
    title: "Start listing items",
    description:
      "Once approved, your seller dashboard unlocks and you can publish your first listing.",
  },
] as const;

function validateSellerForm(values: SellerFormValues): SellerFormErrors {
  const errors: SellerFormErrors = {};

  const name = values.businessName.trim();
  if (!name) {
    errors.businessName = "Enter your business or shop name.";
  } else if (name.length < BUSINESS_NAME_MIN) {
    errors.businessName = `Use at least ${BUSINESS_NAME_MIN} characters for your business name.`;
  } else if (name.length > BUSINESS_NAME_MAX) {
    errors.businessName = `Keep your business name to ${BUSINESS_NAME_MAX} characters or fewer.`;
  }

  const description = values.businessDescription.trim();
  if (!description) {
    errors.businessDescription = "Describe what you plan to sell.";
  } else if (description.length < DESCRIPTION_MIN) {
    errors.businessDescription = `Add a little more detail — at least ${DESCRIPTION_MIN} characters.`;
  } else if (description.length > DESCRIPTION_MAX) {
    errors.businessDescription = `Keep your description to ${DESCRIPTION_MAX.toLocaleString("en-US")} characters or fewer.`;
  }

  if (!values.nidOrDocument.trim()) {
    errors.nidOrDocument =
      "Upload a clear photo of your NID or business document.";
  }

  return errors;
}

function SellerApplicationSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading your seller application"
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:gap-6"
    >
      <span className="sr-only">Loading your seller application…</span>
      <div className={cn(panelClass, "p-5 sm:p-6")}>
        <div className="flex items-start gap-3">
          <Skeleton className="size-11 shrink-0 rounded-2xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-44 rounded-lg" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>
        <div className="mt-7 space-y-6">
          {[0, 1, 2].map((item) => (
            <div key={item} className="space-y-2.5">
              <Skeleton className="h-3.5 w-36" />
              {item === 1 ? (
                <Skeleton className="h-32 w-full rounded-2xl" />
              ) : item === 2 ? (
                <Skeleton className="h-36 w-full rounded-2xl" />
              ) : (
                <Skeleton className="h-12 w-full rounded-2xl" />
              )}
            </div>
          ))}
        </div>
        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <Skeleton className="h-11 w-44 rounded-full" />
        </div>
      </div>
      <div className="space-y-5">
        {[0, 1].map((item) => (
          <div key={item} className={cn(panelClass, "space-y-4 p-5 sm:p-6")}>
            <Skeleton className="h-4 w-36 rounded-lg" />
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex gap-3">
                <Skeleton className="size-9 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function SellerApplicationForm({
  initialValues,
  isReapplying,
  onSubmitted,
}: {
  initialValues: SellerFormValues;
  isReapplying: boolean;
  onSubmitted: (application: SellerApplication, isMock: boolean) => void;
}) {
  const [businessName, setBusinessName] = useState(initialValues.businessName);
  const [businessDescription, setBusinessDescription] = useState(
    initialValues.businessDescription,
  );
  const [documentUrl, setDocumentUrl] = useState(initialValues.nidOrDocument);
  const [errors, setErrors] = useState<SellerFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const descriptionCount = businessDescription.trim().length;
  const descriptionTooLong = descriptionCount > DESCRIPTION_MAX;

  function clearError(field: keyof SellerFormValues) {
    setErrors((previous) =>
      previous[field] ? { ...previous, [field]: undefined } : previous,
    );
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || uploading) return;

    const values: SellerFormValues = {
      businessName,
      businessDescription,
      nidOrDocument: documentUrl,
    };
    const nextErrors = validateSellerForm(values);
    setErrors(nextErrors);

    if (
      nextErrors.businessName ||
      nextErrors.businessDescription ||
      nextErrors.nidOrDocument
    ) {
      setFormError(null);
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      const response = await submitSellerApplication({
        businessName: businessName.trim(),
        businessDescription: businessDescription.trim(),
        nidOrDocument: documentUrl.trim(),
      });
      onSubmitted(response.data, response.isMock);
      toast.success(
        response.isMock
          ? "Preview application submitted — it stays on this page for now."
          : isReapplying
            ? "Your updated application has been sent for review."
            : "Application submitted! We'll review it within 1–2 business days.",
      );
    } catch (caught) {
      const message =
        caught instanceof Error && caught.message
          ? caught.message
          : "We couldn't submit your application. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:gap-6">
      <form
        noValidate
        onSubmit={handleSubmit}
        aria-busy={submitting}
        className={cn(panelClass, "p-5 sm:p-6")}
      >
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <Store className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-[-0.02em] text-ink">
              {isReapplying ? "Update your application" : "Your business details"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Fields marked with an asterisk are required. Only one application
              can be under review at a time.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <TextField
            id="business-name"
            label="Business or shop name"
            required
            icon={Store}
            value={businessName}
            onChange={(event) => {
              setBusinessName(event.target.value);
              clearError("businessName");
            }}
            placeholder="e.g. Rewind Wardrobe"
            autoComplete="organization"
            disabled={submitting}
            error={errors.businessName}
            hint="The storefront name buyers will see — 3 to 80 characters."
          />

          <div>
            <TextAreaField
              id="business-description"
              label="What will you sell?"
              required
              rows={5}
              value={businessDescription}
              onChange={(event) => {
                setBusinessDescription(event.target.value);
                clearError("businessDescription");
              }}
              placeholder="Tell buyers what kinds of items you plan to list, how you source or refurbish them, and anything that makes your shop different."
              disabled={submitting}
              error={errors.businessDescription}
              hint="20 to 1,000 characters. Clear, honest descriptions help buyers trust your storefront."
            />
            <p
              aria-live="polite"
              className={cn(
                "mt-1.5 text-right text-[11px] font-medium tabular-nums",
                descriptionTooLong ? "text-rose-600" : "text-slate-400",
              )}
            >
              {descriptionCount.toLocaleString("en-US")} /{" "}
              {DESCRIPTION_MAX.toLocaleString("en-US")} characters
            </p>
          </div>

          <ImageUploadField
            id="seller-document"
            label="NID or business document"
            value={documentUrl}
            onChange={(url) => {
              setDocumentUrl(url);
              clearError("nidOrDocument");
            }}
            error={errors.nidOrDocument}
            hint="Upload a clear photo of your National ID, trade licence or business registration document (JPG, PNG or WebP up to 5 MB)."
            disabled={submitting}
            onUploadingChange={setUploading}
          />
        </div>

        {formError ? (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium leading-relaxed text-rose-700"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {formError}
          </div>
        ) : null}

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xs text-[11px] leading-relaxed text-slate-400">
            By applying you agree to Bechedaw.com&apos;s seller guidelines and
            community rules.
          </p>
          <button
            type="submit"
            disabled={submitting || uploading}
            className={cn(primaryButtonClass, "w-full shrink-0 sm:w-auto")}
          >
            {submitting ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : isReapplying ? (
              <Sparkles className="size-4" aria-hidden="true" />
            ) : (
              <ArrowRight className="size-4" aria-hidden="true" />
            )}
            {submitting
              ? "Submitting application…"
              : uploading
                ? "Waiting for upload…"
                : isReapplying
                  ? "Submit updated application"
                  : "Submit application"}
          </button>
        </div>
      </form>

      <aside
        aria-label="Seller application information"
        className="space-y-5"
      >
        <section className={cn(panelClass, "p-5 sm:p-6")}>
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-brand-600" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-ink">
              What you&apos;ll get
            </h2>
          </div>
          <ul className="mt-4 space-y-4">
            {SELLER_BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <li key={benefit.title} className="flex gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink">
                      {benefit.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {benefit.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={cn(panelClass, "p-5 sm:p-6")}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-brand-600" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-ink">
              How approval works
            </h2>
          </div>
          <ol className="mt-4 space-y-4">
            {APPROVAL_STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-600 text-[11px] font-semibold text-white">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">
                    {step.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-5 rounded-2xl bg-brand-50/70 px-4 py-3 text-[11px] leading-relaxed text-brand-900 ring-1 ring-brand-100/70">
            Your document is only used to verify your business and is never
            shown publicly on your listings.
          </p>
        </section>
      </aside>
    </div>
  );
}

function SellerApplicationStatusCard({
  application,
  firstName,
  onReapply,
  back,
}: {
  application: SellerApplication;
  firstName: string;
  onReapply: () => void;
  back: { href: string; label: string };
}) {
  const { status } = application;
  const StatusIcon =
    status === "approved"
      ? CheckCircle2
      : status === "rejected"
        ? XCircle
        : Clock;

  const tone =
    status === "approved"
      ? {
          icon: "bg-emerald-50 text-emerald-600 ring-emerald-100",
          badgeLabel: "Application approved",
          title: "You're now a seller on Bechedaw.com",
          body: `Congratulations, ${firstName} — our team approved your storefront. Your seller dashboard is unlocked, so you can start listing items and tracking sales right away.`,
        }
      : status === "rejected"
        ? {
            icon: "bg-rose-50 text-rose-600 ring-rose-100",
            badgeLabel: "Application rejected",
            title: "We couldn't approve your application yet",
            body: `Hi ${firstName}, our review team looked over your application and couldn't approve it this time. Your buyer account is unaffected.`,
          }
        : {
            icon: "bg-amber-50 text-amber-600 ring-amber-100",
            badgeLabel: "Application under review",
            title: "We're reviewing your application",
            body: `Thanks for applying, ${firstName}. Our review team is checking your business details and document — most applications are reviewed within 1–2 business days, and you'll be notified as soon as there's an update.`,
          };

  const submittedAt = application.updatedAt ?? application.createdAt ?? null;

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:gap-6">
      <section className={cn(panelClass, "overflow-hidden")}>
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:p-7">
          <span
            className={cn(
              "grid size-14 shrink-0 place-items-center rounded-2xl ring-1",
              tone.icon,
            )}
          >
            <StatusIcon className="size-7" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <StatusBadge
              status={status}
              kind="seller"
              label={tone.badgeLabel}
            />
            <h2 className="mt-3 text-balance text-lg font-semibold leading-snug tracking-[-0.025em] text-ink sm:text-xl">
              {tone.title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
              {tone.body}
            </p>

            {status === "rejected" ? (
              <div className="mt-5 rounded-2xl border border-rose-100 bg-rose-50/60 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rose-500">
                  Reason from the review team
                </p>
                <p className="mt-2 text-sm leading-relaxed text-rose-900">
                  {application.rejectionReason?.trim() ||
                    "We couldn't verify the business details or document you submitted. Make sure your business name, description and NID/trade document are clear and match each other before re-applying."}
                </p>
              </div>
            ) : null}

            {status === "pending" ? (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-amber-50/70 p-4 ring-1 ring-amber-100/80">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-700">
                    While you wait
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-amber-900/80">
                    Keep browsing and buying as usual — your buyer dashboard,
                    orders and wishlist stay available.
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
                    and quote the business name on your application.
                  </p>
                </div>
              </div>
            ) : null}

            {status === "rejected" ? (
              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                Re-applying will prefill your last submission so you only need
                to fix what changed — use a clear NID, trade licence or
                business document photo and double-check that every detail
                matches.
              </p>
            ) : null}

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              {status === "approved" ? (
                <Link
                  href="/dashboard/seller"
                  className={cn(primaryButtonClass, "w-full sm:w-auto")}
                >
                  Go to Seller Dashboard
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              ) : null}
              {status === "rejected" ? (
                <button
                  type="button"
                  onClick={onReapply}
                  className={cn(primaryButtonClass, "w-full sm:w-auto")}
                >
                  Re-apply with new details
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              ) : null}
              {!(status === "approved" && back.href === "/dashboard/seller") ? (
                <Link
                  href={back.href}
                  className={cn(secondaryButtonClass, "w-full sm:w-auto")}
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  {back.label}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <aside aria-label="Application summary">
        <section className={cn(panelClass, "p-5 sm:p-6")}>
          <h2 className="text-sm font-semibold text-ink">
            Application summary
          </h2>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Business name
              </dt>
              <dd className="mt-1 break-words text-sm font-semibold text-ink">
                {application.businessName || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Status
              </dt>
              <dd className="mt-1.5">
                <StatusBadge
                  status={status}
                  kind="seller"
                  label={tone.badgeLabel}
                />
              </dd>
            </div>
            {application.businessDescription ? (
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  What you&apos;ll sell
                </dt>
                <dd className="mt-1 whitespace-pre-line break-words text-xs leading-relaxed text-slate-600">
                  {application.businessDescription}
                </dd>
              </div>
            ) : null}
            {submittedAt ? (
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  {status === "pending" ? "Submitted" : "Last updated"}
                </dt>
                <dd className="mt-1 text-xs text-slate-600">
                  {formatDate(submittedAt)}
                </dd>
              </div>
            ) : null}
          </dl>
          <p className="mt-5 rounded-2xl bg-brand-50/70 px-4 py-3 text-[11px] leading-relaxed text-brand-900 ring-1 ring-brand-100/70">
            {status === "approved"
              ? "Need help setting up your first listing? Visit your seller dashboard or email support@bechedaw.com."
              : status === "rejected"
                ? "You can update your details and re-apply as many times as you need. Our team is happy to help if something is unclear."
                : "We'll notify you here and by email as soon as your application is reviewed. No further action is needed right now."}
          </p>
        </section>
      </aside>
    </div>
  );
}

type ApplicationResult = {
  key: string;
  application: SellerApplication | null;
  isMock: boolean;
};

export default function BecomeSellerView({
  displayName,
  role = "user",
}: {
  displayName: string;
  role?: "user" | "seller";
}) {
  const firstName = displayName.trim().split(/\s+/)[0] || "there";
  // Pending/rejected sellers can reach this page to re-apply; send them back
  // to their own workspace instead of the buyer-only overview.
  const back =
    role === "seller"
      ? { href: "/dashboard/seller", label: "Back to seller dashboard" }
      : { href: "/dashboard/user", label: "Back to buyer dashboard" };

  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `seller-application-${reloadKey}`;
  const [result, setResult] = useState<ApplicationResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );
  const [reapplying, setReapplying] = useState(false);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  useEffect(() => {
    let cancelled = false;

    getMySellerApplication()
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          application: response.data,
          isMock: response.isMock,
        });
        setError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError({
          key: requestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load your seller application right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const application = current?.application ?? null;
  const isMock = current?.isMock ?? false;
  const isReapplying = Boolean(
    application && application.status === "rejected" && reapplying,
  );
  const showForm = !loading && !errorMessage && (application === null || isReapplying);

  function retry() {
    setError(null);
    setReloadKey((value) => value + 1);
  }

  function handleSubmitted(
    nextApplication: SellerApplication,
    submittedAsPreview: boolean,
  ) {
    setReapplying(false);
    setResult({
      key: requestKey,
      application: nextApplication,
      isMock: submittedAsPreview,
    });
    setError(null);
  }

  function handleReapply() {
    setReapplying(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const headerTitle = loading
    ? "Become a Seller"
    : showForm
      ? isReapplying
        ? "Update and re-apply"
        : "Become a Seller"
      : "Seller application";

  const headerDescription = loading
    ? "Checking the status of your seller application…"
    : showForm
      ? isReapplying
        ? "Make the changes the review team asked for and send a fresh application. Your last details are filled in below so you don't have to start over."
        : "Open your own storefront on Bechedaw.com. Share a few details about your business and upload a document so our team can verify you."
      : "You're one step closer to selling on Bechedaw.com. Here's where your seller application stands right now.";

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Seller application"
        title={headerTitle}
        description={headerDescription}
        action={
          !loading ? (
            <Link
              href={back.href}
              className={cn(secondaryButtonClass, "whitespace-nowrap")}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {back.label}
            </Link>
          ) : undefined
        }
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load your seller application"
          message={errorMessage}
          onRetry={retry}
        />
      ) : loading ? (
        <SellerApplicationSkeleton />
      ) : (
        <>
          <DemoDataNotice
            show={isMock}
            message="Preview mode — the seller application API isn't connected yet, so submitting this form won't reach our review team. Your preview application is kept on this page only."
          />

          {showForm ? (
            <SellerApplicationForm
              key={
                isReapplying
                  ? `reapply-${application?.id ?? "last-application"}`
                  : "new-application"
              }
              initialValues={{
                businessName: isReapplying
                  ? (application?.businessName ?? "")
                  : "",
                businessDescription: isReapplying
                  ? (application?.businessDescription ?? "")
                  : "",
                nidOrDocument: isReapplying
                  ? (application?.nidOrDocument ?? "")
                  : "",
              }}
              isReapplying={isReapplying}
              onSubmitted={handleSubmitted}
            />
          ) : application ? (
            <SellerApplicationStatusCard
              application={application}
              firstName={firstName}
              onReapply={handleReapply}
              back={back}
            />
          ) : null}
        </>
      )}
    </div>
  );
}

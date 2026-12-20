"use client";

import {
  AlertCircle,
  Building2,
  Info,
  LoaderCircle,
  Lock,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { TextAreaField, TextField } from "@/components/dashboard/FormField";
import { panelClass, primaryButtonClass } from "@/components/dashboard/styles";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/format";
import { startCheckout } from "@/lib/services/checkout";

export type ShippingFormValues = {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
};

type ShippingFormField = keyof ShippingFormValues;
type ShippingFormErrors = Partial<Record<ShippingFormField, string>>;

const FIELD_IDS: Array<{ field: ShippingFormField; id: string }> = [
  { field: "fullName", id: "checkout-fullName" },
  { field: "phone", id: "checkout-phone" },
  { field: "address", id: "checkout-address" },
  { field: "city", id: "checkout-city" },
  { field: "notes", id: "checkout-notes" },
];

const IDS: Record<ShippingFormField, string> = {
  fullName: "checkout-fullName",
  phone: "checkout-phone",
  address: "checkout-address",
  city: "checkout-city",
  notes: "checkout-notes",
};

/** Mirrors the backend's shipping phone rule so valid input never bounces. */
const PHONE_PATTERN = /^[+\d][\d\s-]{6,19}$/;
const NOTES_MAX = 300;

export function validateShippingForm(
  values: ShippingFormValues,
): ShippingFormErrors {
  const errors: ShippingFormErrors = {};

  const fullName = values.fullName.trim();
  if (!fullName) {
    errors.fullName = "Enter the receiver's full name.";
  } else if (fullName.length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  } else if (fullName.length > 80) {
    errors.fullName = "Full name must be 80 characters or fewer.";
  }

  const phone = values.phone.trim();
  if (!phone) {
    errors.phone = "Enter a phone number for delivery.";
  } else if (!PHONE_PATTERN.test(phone)) {
    errors.phone = "Enter a valid phone number, like 01712-345678.";
  }

  const address = values.address.trim();
  if (!address) {
    errors.address = "Enter your delivery address.";
  } else if (address.length < 5) {
    errors.address = "Address must be at least 5 characters.";
  } else if (address.length > 200) {
    errors.address = "Address must be 200 characters or fewer.";
  }

  const city = values.city.trim();
  if (!city) {
    errors.city = "Enter your city.";
  } else if (city.length < 2) {
    errors.city = "City must be at least 2 characters.";
  } else if (city.length > 60) {
    errors.city = "City must be 60 characters or fewer.";
  }

  if (values.notes.trim().length > NOTES_MAX) {
    errors.notes = `Notes must be ${NOTES_MAX} characters or fewer.`;
  }

  return errors;
}

type ShippingFormProps = {
  listingId: string;
  initialValues: ShippingFormValues;
  profileError?: string | null;
};

export default function ShippingForm({
  listingId,
  initialValues,
  profileError,
}: ShippingFormProps) {
  const [values, setValues] = useState<ShippingFormValues>(initialValues);
  const [errors, setErrors] = useState<ShippingFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitErrorStatus, setSubmitErrorStatus] = useState<number | null>(
    null,
  );
  const [unavailable, setUnavailable] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function setField(field: ShippingFormField, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) =>
      previous[field] ? { ...previous, [field]: undefined } : previous,
    );
    if (!unavailable) {
      setSubmitError(null);
      setSubmitErrorStatus(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || unavailable) return;

    const nextErrors = validateShippingForm(values);
    setErrors(nextErrors);

    const firstInvalid = FIELD_IDS.find(({ field }) => nextErrors[field]);
    if (firstInvalid) {
      setSubmitError(null);
      requestAnimationFrame(() =>
        document.getElementById(firstInvalid.id)?.focus(),
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitErrorStatus(null);

    try {
      const notes = values.notes.trim();
      const session = await startCheckout({
        listingId,
        shippingAddress: {
          fullName: values.fullName.trim(),
          phone: values.phone.trim(),
          address: values.address.trim(),
          city: values.city.trim(),
          ...(notes ? { notes } : {}),
        },
      });

      window.location.href = session.paymentUrl;
    } catch (error) {
      const status = error instanceof ApiError ? error.status : null;
      const message =
        error instanceof ApiError
          ? error.message
          : error instanceof Error && error.message
            ? error.message
            : "We couldn't start your checkout right now. Please try again.";

      setSubmitError(message);
      setSubmitErrorStatus(status);
      if (status === 404 || status === 409) setUnavailable(true);
      toast.error(message);
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="shipping-form-title"
      className={cn(panelClass, "p-5 sm:p-6 lg:p-7")}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700">
            Shipping details
          </p>
          <h2
            id="shipping-form-title"
            className="mt-2 text-xl font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-2xl"
          >
            Where should we deliver it?
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-[13px]">
            We&apos;ve prefilled what we know from your profile — edit anything
            that has changed.
          </p>
        </div>
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100"
        >
          <Truck className="size-[18px]" />
        </span>
      </div>

      {profileError ? (
        <p className="mt-5 flex items-start gap-2 rounded-2xl border border-amber-200/80 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
          <Info
            className="mt-0.5 size-3.5 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          We couldn&apos;t load your saved profile details, so please fill in
          your delivery information below.
        </p>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-busy={submitting}
        className="mt-6 space-y-5"
      >
        {submitError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-relaxed text-rose-700"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0 space-y-1">
              <p>{submitError}</p>
              {submitErrorStatus === 401 ? (
                <Link
                  href={`/login?next=/checkout/${encodeURIComponent(listingId)}`}
                  className="inline-flex rounded-sm font-semibold text-rose-800 underline underline-offset-4 transition hover:text-rose-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  Log in again
                </Link>
              ) : null}
              {unavailable ? (
                <Link
                  href="/listings"
                  className="inline-flex rounded-sm font-semibold text-rose-800 underline underline-offset-4 transition hover:text-rose-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                >
                  Browse other listings
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id={IDS.fullName}
            name="fullName"
            label="Full name"
            icon={UserRound}
            autoComplete="name"
            placeholder="Receiver's full name"
            required
            disabled={submitting}
            value={values.fullName}
            onChange={(event) => setField("fullName", event.target.value)}
            error={errors.fullName}
          />
          <TextField
            id={IDS.phone}
            name="phone"
            label="Phone number"
            icon={Phone}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="01712-345678"
            required
            disabled={submitting}
            value={values.phone}
            onChange={(event) => setField("phone", event.target.value)}
            error={errors.phone}
          />
        </div>

        <TextAreaField
          id={IDS.address}
          name="address"
          label="Delivery address"
          rows={3}
          autoComplete="street-address"
          placeholder="House / road, area, landmark"
          required
          disabled={submitting}
          value={values.address}
          onChange={(event) => setField("address", event.target.value)}
          error={errors.address}
          hint="Include house, road and area so the seller can deliver smoothly."
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id={IDS.city}
            name="city"
            label="City"
            icon={Building2}
            autoComplete="address-level2"
            placeholder="Dhaka"
            required
            disabled={submitting}
            value={values.city}
            onChange={(event) => setField("city", event.target.value)}
            error={errors.city}
          />
          <p className="hidden items-center gap-2 self-end rounded-2xl bg-slate-50/80 px-4 py-3 text-[11px] leading-relaxed text-slate-500 ring-1 ring-slate-100 sm:flex">
            <MapPin
              className="size-3.5 shrink-0 text-brand-500"
              aria-hidden="true"
            />
            Your address is only shared with the seller for delivery.
          </p>
        </div>

        <TextAreaField
          id={IDS.notes}
          name="notes"
          label="Delivery notes (optional)"
          rows={3}
          placeholder="Apartment, gate code, preferred delivery time…"
          disabled={submitting}
          value={values.notes}
          onChange={(event) => setField("notes", event.target.value)}
          error={errors.notes}
          hint={`Optional — helpful landmarks or timing. ${values.notes.length}/${NOTES_MAX}`}
        />

        <div className="border-t border-slate-100 pt-5">
          <button
            type="submit"
            disabled={submitting || unavailable}
            aria-busy={submitting}
            className={cn(primaryButtonClass, "h-12 w-full text-[15px]")}
          >
            {submitting ? (
              <>
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
                Redirecting to secure payment...
              </>
            ) : (
              <>
                <Lock className="size-4" aria-hidden="true" />
                Pay securely
              </>
            )}
          </button>

          <p className="mt-3.5 flex items-start justify-center gap-1.5 text-center text-[11px] leading-relaxed text-slate-400">
            <ShieldCheck
              className="mt-px size-3.5 shrink-0 text-emerald-500"
              aria-hidden="true"
            />
            <span>
              Payments are processed securely by Stripe. The amount is charged
              in USD at the platform rate. Bechedaw never stores your card
              details.
            </span>
          </p>
        </div>
      </form>
    </section>
  );
}

"use client";

import {
  AlertCircle,
  BadgeCheck,
  CalendarDays,
  LoaderCircle,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RotateCcw,
  Save,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import DemoDataNotice from "@/components/dashboard/DemoDataNotice";
import ErrorState from "@/components/dashboard/ErrorState";
import { TextField } from "@/components/dashboard/FormField";
import ImageUploadField from "@/components/dashboard/ImageUploadField";
import PageHeader from "@/components/dashboard/PageHeader";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import UserAvatar from "@/components/dashboard/UserAvatar";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { normalizeRole, ROLE_LABEL } from "@/lib/dashboard-types";
import { cn, formatDate } from "@/lib/format";
import { getMyProfile, updateMyProfile } from "@/lib/services/user";
import type { UserProfile } from "@/lib/types/user";

const NAME_MIN = 2;
const NAME_MAX = 60;
const ADDRESS_MAX = 250;
const BD_MOBILE_PATTERN = /^(?:\+?880|0)1[3-9]\d{8}$/;

type ProfileFormValues = {
  name: string;
  image: string;
  phone: string;
  address: string;
};

type ProfileFormErrors = Partial<Record<keyof ProfileFormValues, string>>;

function compactPhone(value: string): string {
  return value.replace(/[\s\-()]/g, "");
}

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function validateProfileForm(values: ProfileFormValues): ProfileFormErrors {
  const errors: ProfileFormErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "Enter your full name.";
  } else if (name.length < NAME_MIN) {
    errors.name = `Your name must be at least ${NAME_MIN} characters.`;
  } else if (name.length > NAME_MAX) {
    errors.name = `Keep your name to ${NAME_MAX} characters or fewer.`;
  }

  const image = values.image.trim();
  if (image && !isValidHttpUrl(image)) {
    errors.image =
      "We couldn't use that photo link. Upload the image again and try saving.";
  }

  const phone = compactPhone(values.phone);
  if (phone && !BD_MOBILE_PATTERN.test(phone)) {
    errors.phone =
      "Enter a valid Bangladeshi mobile number, like 01712-345678 or +8801712345678.";
  }

  const address = values.address.trim();
  if (address.length > ADDRESS_MAX) {
    errors.address = `Keep your address to ${ADDRESS_MAX} characters or fewer.`;
  }

  return errors;
}

function ProfileSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading your profile"
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)] xl:gap-6"
    >
      <span className="sr-only">Loading your profile…</span>

      <div className={cn(panelClass, "overflow-hidden")}>
        <Skeleton className="h-28 w-full rounded-none" />
        <div className="space-y-4 px-5 pb-6 sm:px-6">
          <div className="-mt-12 flex items-end justify-between">
            <Skeleton className="size-[88px] rounded-full ring-4 ring-white" />
            <Skeleton className="mb-1 h-6 w-24 rounded-full" />
          </div>
          <Skeleton className="h-6 w-40 rounded-lg" />
          <Skeleton className="h-4 w-48" />
          <div className="space-y-4 border-t border-slate-100 pt-5">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-9 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-2.5 w-16" />
                  <Skeleton className="h-3.5 w-36" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={cn(panelClass, "p-5 sm:p-6")}>
        <div className="flex items-start gap-3">
          <Skeleton className="size-11 shrink-0 rounded-2xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-44 rounded-lg" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        </div>
        <div className="mt-6 space-y-5">
          <div className="space-y-2.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className={cn("space-y-2.5", item >= 2 && "sm:col-span-2")}
              >
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-12 w-full rounded-2xl" />
              </div>
            ))}
          </div>
        </div>
        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
          <Skeleton className="h-11 w-40 rounded-full" />
        </div>
      </div>
    </div>
  );
}

function ProfileContent({
  profile,
  isMock,
}: {
  profile: UserProfile;
  isMock: boolean;
}) {
  const router = useRouter();
  const [savedProfile, setSavedProfile] = useState<UserProfile>(profile);
  const [name, setName] = useState(profile.name ?? "");
  const [image, setImage] = useState(profile.image ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [address, setAddress] = useState(profile.address ?? "");
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const role = normalizeRole(savedProfile.role);
  const roleLabel = ROLE_LABEL[role];
  const email = savedProfile.email || profile.email;
  const busy = saving || uploading;

  const hasChanges =
    name !== (savedProfile.name ?? "") ||
    image !== (savedProfile.image ?? "") ||
    phone !== (savedProfile.phone ?? "") ||
    address !== (savedProfile.address ?? "");

  const footerNote = uploading
    ? "Uploading your photo…"
    : saving
      ? "Saving your changes…"
      : hasChanges
        ? "You have unsaved changes."
        : "Everything is up to date.";

  function clearError(field: keyof ProfileFormValues) {
    setErrors((previous) =>
      previous[field] ? { ...previous, [field]: undefined } : previous,
    );
    setFormError(null);
  }

  function handleReset() {
    if (busy) return;
    setName(savedProfile.name ?? "");
    setImage(savedProfile.image ?? "");
    setPhone(savedProfile.phone ?? "");
    setAddress(savedProfile.address ?? "");
    setErrors({});
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const values: ProfileFormValues = { name, image, phone, address };
    const nextErrors = validateProfileForm(values);
    setErrors(nextErrors);
    if (
      nextErrors.name ||
      nextErrors.image ||
      nextErrors.phone ||
      nextErrors.address
    ) {
      setFormError(null);
      return;
    }

    const nextName = name.trim();
    const nextImage = image.trim();
    const nextPhone = phone.trim();
    const nextAddress = address.trim();

    setSaving(true);
    setFormError(null);
    try {
      const response = await updateMyProfile({
        name: nextName,
        image: nextImage,
        phone: nextPhone,
        address: nextAddress,
      });

      setSavedProfile((previous) => ({
        ...previous,
        name: nextName,
        image: nextImage || null,
        phone: nextPhone,
        address: nextAddress,
      }));
      setName(nextName);
      setImage(nextImage);
      setPhone(nextPhone);
      setAddress(nextAddress);

      toast.success(
        response.isMock
          ? "Profile saved in this preview — connect the API to persist it."
          : "Your profile has been updated.",
      );
      if (!response.isMock) {
        router.refresh();
      }
    } catch (caught) {
      const message =
        caught instanceof Error && caught.message
          ? caught.message
          : "We couldn't update your profile. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <DemoDataNotice
        show={isMock}
        message="Preview data — the profile API isn't connected yet, so these details combine sample data from src/lib/mock with your signed-in account. Saving updates this preview only."
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)] xl:gap-6">
        {/* Profile card */}
        <section className={cn(panelClass, "overflow-hidden")}>
          <div className="relative h-28 overflow-hidden bg-gradient-to-r from-brand-600 via-brand-500 to-sky-400">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-dot-grid opacity-30"
            />
            <div
              aria-hidden="true"
              className="absolute -right-8 -top-10 size-36 rounded-full bg-white/20 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-12 left-10 size-28 rounded-full bg-brand-300/40 blur-2xl"
            />
          </div>

          <div className="relative px-5 pb-6 sm:px-6">
            <div className="-mt-12 flex items-end justify-between gap-3">
              <UserAvatar
                name={savedProfile.name || "Bechedaw member"}
                image={savedProfile.image}
                size="xl"
                className="bg-brand-600 text-2xl shadow-lg"
              />
              <span className="mb-1 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-100">
                <BadgeCheck className="size-3.5" aria-hidden="true" />
                {roleLabel} account
              </span>
            </div>

            <h2 className="mt-4 break-words text-xl font-semibold tracking-[-0.03em] text-ink">
              {savedProfile.name || "Bechedaw member"}
            </h2>
            <p className="mt-0.5 break-all text-sm text-slate-500">{email}</p>

            <dl className="mt-5 space-y-4 border-t border-slate-100 pt-5">
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <Phone className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Phone
                  </dt>
                  <dd className="mt-0.5 break-words text-sm text-slate-700">
                    {savedProfile.phone?.trim() ? (
                      savedProfile.phone
                    ) : (
                      <span className="text-slate-400">Not added yet</span>
                    )}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <MapPin className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Delivery address
                  </dt>
                  <dd className="mt-0.5 break-words text-sm leading-relaxed text-slate-700">
                    {savedProfile.address?.trim() ? (
                      savedProfile.address
                    ) : (
                      <span className="text-slate-400">Not added yet</span>
                    )}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <CalendarDays className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Member since
                  </dt>
                  <dd className="mt-0.5 text-sm text-slate-700">
                    {savedProfile.createdAt
                      ? formatDate(savedProfile.createdAt)
                      : "Recently joined"}
                  </dd>
                </div>
              </div>
            </dl>

            <p className="mt-5 rounded-2xl bg-slate-50/80 px-4 py-3 text-[11px] leading-relaxed text-slate-500 ring-1 ring-slate-100">
              Your phone and delivery address are only shared with a seller
              after you place an order with them.
            </p>
          </div>
        </section>

        {/* Edit form */}
        <form
          noValidate
          onSubmit={handleSubmit}
          aria-busy={saving}
          className={cn(panelClass, "p-5 sm:p-6")}
        >
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
              <Pencil className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold tracking-[-0.02em] text-ink">
                Personal information
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Update how your name, photo and contact details appear across
                Bechedaw.com. Fields marked with an asterisk are required.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <ImageUploadField
              id="profile-image"
              label="Profile photo"
              variant="avatar"
              required={false}
              value={image || null}
              onChange={(url) => {
                setImage(url);
                clearError("image");
              }}
              error={errors.image}
              hint="JPG, PNG or WebP up to 5 MB. A clear photo helps sellers recognise you."
              disabled={saving}
              onUploadingChange={setUploading}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                id="profile-name"
                label="Full name"
                required
                icon={UserRound}
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  clearError("name");
                }}
                placeholder="e.g. Ayesha Rahman"
                autoComplete="name"
                disabled={saving}
                error={errors.name}
                hint="2 to 60 characters — shown on reviews and orders."
              />

              <TextField
                id="profile-phone"
                label="Phone number"
                icon={Phone}
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  clearError("phone");
                }}
                placeholder="01712-345678"
                autoComplete="tel"
                disabled={saving}
                error={errors.phone}
                hint="Optional — used for delivery updates."
              />

              <div className="sm:col-span-2">
                <TextField
                  id="profile-email"
                  label="Email address"
                  icon={Mail}
                  type="email"
                  value={email}
                  readOnly
                  trailing={<Lock className="size-4" aria-hidden="true" />}
                  hint="Used to sign in and receive order updates. It can't be changed here."
                />
              </div>

              <div className="sm:col-span-2">
                <TextField
                  id="profile-address"
                  label="Delivery address"
                  icon={MapPin}
                  value={address}
                  onChange={(event) => {
                    setAddress(event.target.value);
                    clearError("address");
                  }}
                  placeholder="House, road, area, city"
                  autoComplete="street-address"
                  disabled={saving}
                  error={errors.address}
                  hint="Optional — up to 250 characters. We use this to prefill delivery details at checkout."
                />
              </div>
            </div>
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
            <p
              aria-live="polite"
              className={cn(
                "text-[11px] leading-relaxed",
                hasChanges && !saving
                  ? "font-medium text-amber-600"
                  : "text-slate-400",
              )}
            >
              {footerNote}
            </p>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleReset}
                disabled={busy || !hasChanges}
                className={cn(secondaryButtonClass, "w-full sm:w-auto")}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Reset
              </button>
              <button
                type="submit"
                disabled={busy || !hasChanges}
                className={cn(primaryButtonClass, "w-full sm:w-auto")}
              >
                {saving ? (
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Save className="size-4" aria-hidden="true" />
                )}
                {saving ? "Saving changes…" : "Save changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}

type ProfileResult = {
  key: string;
  profile: UserProfile;
  isMock: boolean;
};

export default function UserProfileView({
  name,
  email,
  image,
  role,
}: {
  name: string;
  email: string;
  image: string | null;
  role: string;
}) {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `profile-${reloadKey}`;
  const [result, setResult] = useState<ProfileResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  useEffect(() => {
    let cancelled = false;

    getMyProfile({ name, email, image, role })
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          profile: {
            ...response.data,
            name: response.data.name?.trim() || name,
            email: response.data.email?.trim() || email,
            image: response.data.image ?? image ?? null,
            role: response.data.role ?? role,
          },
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
              : "We couldn't load your profile right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, name, email, image, role]);

  function retry() {
    setError(null);
    setReloadKey((value) => value + 1);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Account settings"
        title="Profile"
        description="Keep your photo and contact details up to date so sellers and our support team can reach you."
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load your profile"
          message={errorMessage}
          onRetry={retry}
        />
      ) : loading ? (
        <ProfileSkeleton />
      ) : current ? (
        <ProfileContent
          key={requestKey}
          profile={current.profile}
          isMock={current.isMock}
        />
      ) : null}
    </div>
  );
}

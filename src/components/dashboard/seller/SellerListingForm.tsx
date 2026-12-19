"use client";

import {
  AlertCircle,
  AlertTriangle,
  ChevronDown,
  LoaderCircle,
  RefreshCw,
  Save,
  Send,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { TextAreaField, TextField } from "@/components/dashboard/FormField";
import ListingImageUploadField from "@/components/dashboard/seller/ListingImageUploadField";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { cn } from "@/lib/format";
import {
  createSellerListing,
  getCategories,
  updateSellerListing,
  type SellerCategoryOption,
  type SellerListing,
  type SellerListingCondition,
  type SellerListingInput,
} from "@/lib/services/seller";

const TITLE_MIN = 3;
const TITLE_MAX = 100;
const DESCRIPTION_MIN = 20;
const DESCRIPTION_MAX = 2000;
const LOCATION_MIN = 2;
const LOCATION_MAX = 100;
const PRICE_MAX = 100000000;
const IMAGE_MAX_COUNT = 5;
const IMAGE_MAX_BYTES = 2 * 1024 * 1024;

const CONDITIONS: Array<{ value: SellerListingCondition; label: string }> = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

type FormValues = {
  title: string;
  description: string;
  categoryId: string;
  condition: SellerListingCondition | "";
  price: string;
  location: string;
  images: string[];
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const FIELD_IDS: Record<keyof FormValues, string> = {
  title: "listing-title",
  description: "listing-description",
  categoryId: "listing-category",
  condition: "listing-condition",
  price: "listing-price",
  location: "listing-location",
  images: "listing-images",
};

const EMPTY_VALUES: FormValues = {
  title: "",
  description: "",
  categoryId: "",
  condition: "",
  price: "",
  location: "",
  images: [],
};

function valuesFromListing(listing: SellerListing): FormValues {
  return {
    title: listing.title,
    description: listing.description,
    categoryId: listing.categoryId,
    condition: listing.condition,
    price: Number.isFinite(listing.price) ? String(listing.price) : "",
    location: listing.location,
    images: [...listing.images],
  };
}

function validateListingForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  const title = values.title.trim();
  if (title.length < TITLE_MIN || title.length > TITLE_MAX) {
    errors.title = `Title must be ${TITLE_MIN} to ${TITLE_MAX} characters.`;
  }

  const description = values.description.trim();
  if (
    description.length < DESCRIPTION_MIN ||
    description.length > DESCRIPTION_MAX
  ) {
    errors.description = `Description must be ${DESCRIPTION_MIN} to ${DESCRIPTION_MAX} characters.`;
  }

  if (!values.categoryId) {
    errors.categoryId = "Please select a category.";
  }

  if (!CONDITIONS.some((entry) => entry.value === values.condition)) {
    errors.condition = "Please select the item's condition.";
  }

  const priceText = values.price.trim();
  if (!priceText) {
    errors.price = "Enter a price greater than 0.";
  } else {
    const price = Number(priceText);
    if (!Number.isFinite(price) || price <= 0) {
      errors.price = "Price must be a number greater than 0.";
    } else if (price > PRICE_MAX) {
      errors.price = `Price must not exceed ${PRICE_MAX.toLocaleString("en-US")}.`;
    }
  }

  const location = values.location.trim();
  if (location.length < LOCATION_MIN || location.length > LOCATION_MAX) {
    errors.location = `Location must be ${LOCATION_MIN} to ${LOCATION_MAX} characters.`;
  }

  if (values.images.length < 1) {
    errors.images = "Add at least one image.";
  } else if (values.images.length > IMAGE_MAX_COUNT) {
    errors.images = `Add up to ${IMAGE_MAX_COUNT} images.`;
  }

  return errors;
}

type SelectFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  children: ReactNode;
};

function SelectField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  required,
  disabled,
  children,
}: SelectFieldProps) {
  const describedBy = error
    ? `${id}-error`
    : hint
      ? `${id}-hint`
      : undefined;

  return (
    <div>
      <label htmlFor={id} className="text-xs font-semibold text-ink">
        {label}
        {required ? (
          <span className="text-rose-500" aria-hidden="true">
            {" "}
            *
          </span>
        ) : null}
      </label>
      <div className="relative mt-2">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-12 w-full appearance-none rounded-2xl border bg-white pl-4 pr-10 text-sm text-ink outline-none transition focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500",
            error
              ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
              : "border-slate-200 focus:border-brand-400 focus:ring-brand-100",
          )}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 flex items-start gap-1.5 text-xs font-medium text-rose-600"
        >
          <AlertCircle
            className="mt-px size-3.5 shrink-0"
            aria-hidden="true"
          />
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className="mt-2 text-xs leading-relaxed text-slate-400"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type SellerListingFormProps = {
  mode: "create" | "edit";
  listingId?: string;
  initialListing?: SellerListing;
};

export default function SellerListingForm({
  mode,
  listingId,
  initialListing,
}: SellerListingFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(() =>
    initialListing ? valuesFromListing(initialListing) : EMPTY_VALUES,
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [categories, setCategories] = useState<SellerCategoryOption[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [categoriesReloadKey, setCategoriesReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getCategories()
      .then((options) => {
        if (cancelled) return;
        setCategories(options);
        setCategoriesError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setCategoriesError(
          caught instanceof Error && caught.message
            ? caught.message
            : "We couldn't load categories. Please try again.",
        );
      })
      .finally(() => {
        if (!cancelled) setCategoriesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [categoriesReloadKey]);

  const categoryOptions = [...categories];
  if (
    initialListing?.categoryId &&
    !categoryOptions.some((option) => option._id === initialListing.categoryId)
  ) {
    categoryOptions.push({
      _id: initialListing.categoryId,
      name: initialListing.categoryName || "Current category",
    });
  }

  const categoriesEmpty =
    !categoriesLoading &&
    !categoriesError &&
    categories.length === 0 &&
    categoryOptions.length === 0;
  const isRejectedEdit =
    mode === "edit" && initialListing?.status === "rejected";
  const saveDisabled =
    submitting ||
    uploading ||
    categoriesLoading ||
    Boolean(categoriesError);

  function updateField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function retryCategories() {
    setCategoriesLoading(true);
    setCategoriesError(null);
    setCategoriesReloadKey((value) => value + 1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || uploading) return;

    const nextErrors = validateListingForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstField = (
        [
          "title",
          "description",
          "categoryId",
          "condition",
          "price",
          "location",
          "images",
        ] as Array<keyof FormValues>
      ).find((field) => nextErrors[field]);
      if (firstField) {
        document.getElementById(FIELD_IDS[firstField])?.focus();
      }
      return;
    }

    const condition = values.condition;
    if (!condition) return;

    const payload: SellerListingInput = {
      title: values.title.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      condition,
      location: values.location.trim(),
      categoryId: values.categoryId,
      images: values.images,
    };

    setSubmitting(true);
    try {
      if (mode === "edit" && listingId) {
        await updateSellerListing(listingId, payload);
        toast.success(
          isRejectedEdit
            ? "Listing updated and resubmitted for admin approval"
            : "Listing updated",
        );
      } else {
        await createSellerListing(payload);
        toast.success("Listing submitted for admin approval");
      }
      router.push("/dashboard/seller/listings");
    } catch (caught) {
      toast.error(
        caught instanceof Error && caught.message
          ? caught.message
          : "We couldn't save your listing. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className={cn(panelClass, "p-5 sm:p-6")}
    >
      {isRejectedEdit ? (
        <div
          role="status"
          className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/80 px-4 py-3.5 text-xs leading-relaxed text-amber-900"
        >
          <AlertTriangle
            className="mt-0.5 size-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <div className="min-w-0 space-y-1">
            <p className="font-semibold text-amber-900">
              This listing was rejected and needs another review.
            </p>
            {initialListing?.rejectionReason ? (
              <p>
                <span className="font-semibold">Reason:</span>{" "}
                {initialListing.rejectionReason}
              </p>
            ) : null}
            <p>
              Saving your changes will resubmit it for admin approval and return
              its status to pending.
            </p>
          </div>
        </div>
      ) : null}

      {categoriesError ? (
        <div
          role="alert"
          className="mb-5 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-rose-700">
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">We couldn&apos;t load categories.</p>
              <p>{categoriesError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={retryCategories}
            disabled={categoriesLoading}
            className={cn(secondaryButtonClass, "h-9 shrink-0 px-4 text-xs")}
          >
            <RefreshCw
              className={cn("size-3.5", categoriesLoading && "animate-spin")}
              aria-hidden="true"
            />
            Retry
          </button>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <TextField
            id={FIELD_IDS.title}
            label="Title"
            required
            value={values.title}
            onChange={(event) => updateField("title", event.target.value)}
            error={errors.title}
            hint={`${TITLE_MIN} to ${TITLE_MAX} characters.`}
            placeholder="e.g. Vintage leather armchair"
            disabled={submitting}
          />
        </div>

        <div className="sm:col-span-2">
          <TextAreaField
            id={FIELD_IDS.description}
            label="Description"
            required
            rows={6}
            value={values.description}
            onChange={(event) =>
              updateField("description", event.target.value)
            }
            error={errors.description}
            hint={`${DESCRIPTION_MIN} to ${DESCRIPTION_MAX} characters. Include condition details, measurements and anything a buyer should know.`}
            placeholder="Describe the item, its condition, and why someone would love it."
            disabled={submitting}
          />
        </div>

        <SelectField
          id={FIELD_IDS.categoryId}
          label="Category"
          required
          value={values.categoryId}
          onChange={(value) => updateField("categoryId", value)}
          error={errors.categoryId}
          hint={
            categoriesEmpty
              ? "No categories are available yet. Ask an admin to add categories before creating a listing."
              : "Choose the category that best matches your item."
          }
          disabled={submitting || categoriesLoading || Boolean(categoriesError)}
        >
          <option value="" disabled>
            {categoriesLoading
              ? "Loading categories…"
              : categoriesError
                ? "Categories unavailable"
                : "Select a category"}
          </option>
          {categoryOptions.map((option) => (
            <option key={option._id} value={option._id}>
              {option.name}
            </option>
          ))}
        </SelectField>

        <SelectField
          id={FIELD_IDS.condition}
          label="Condition"
          required
          value={values.condition}
          onChange={(value) =>
            updateField("condition", value as SellerListingCondition | "")
          }
          error={errors.condition}
          hint="Be accurate so buyers know what to expect."
          disabled={submitting}
        >
          <option value="" disabled>
            Select condition
          </option>
          {CONDITIONS.map((condition) => (
            <option key={condition.value} value={condition.value}>
              {condition.label}
            </option>
          ))}
        </SelectField>

        <TextField
          id={FIELD_IDS.price}
          label="Price"
          required
          type="number"
          min="0.01"
          step="0.01"
          inputMode="decimal"
          value={values.price}
          onChange={(event) => updateField("price", event.target.value)}
          error={errors.price}
          hint="Enter an amount in BDT greater than 0."
          placeholder="0"
          trailing={
            <span className="text-xs font-semibold text-slate-400">BDT</span>
          }
          disabled={submitting}
        />

        <TextField
          id={FIELD_IDS.location}
          label="Location"
          required
          value={values.location}
          onChange={(event) => updateField("location", event.target.value)}
          error={errors.location}
          hint={`${LOCATION_MIN} to ${LOCATION_MAX} characters, e.g. Dhanmondi, Dhaka.`}
          placeholder="e.g. Dhanmondi, Dhaka"
          disabled={submitting}
        />

        <div className="sm:col-span-2">
          <ListingImageUploadField
            id={FIELD_IDS.images}
            label="Images"
            images={values.images}
            onChange={(images) => updateField("images", images)}
            error={errors.images}
            hint="The first photo is used as the listing cover. You can remove and re-add photos anytime before submitting."
            required
            disabled={submitting}
            onUploadingChange={setUploading}
            maxImages={IMAGE_MAX_COUNT}
            maxBytes={IMAGE_MAX_BYTES}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href="/dashboard/seller/listings"
          aria-disabled={submitting || undefined}
          className={cn(
            secondaryButtonClass,
            submitting && "pointer-events-none opacity-60",
          )}
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saveDisabled}
          className={primaryButtonClass}
        >
          {submitting ? (
            <LoaderCircle
              className="size-4 animate-spin"
              aria-hidden="true"
            />
          ) : mode === "edit" ? (
            <Save className="size-4" aria-hidden="true" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
          {submitting
            ? mode === "edit"
              ? "Saving…"
              : "Submitting…"
            : mode === "edit"
              ? "Save changes"
              : "Submit listing"}
        </button>
      </div>
    </form>
  );
}

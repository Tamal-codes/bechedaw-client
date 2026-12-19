"use client";

import {
  AlertCircle,
  ImagePlus,
  LoaderCircle,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useId, useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/format";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_UPLOAD_BYTES,
  uploadImage,
  validateImageFile,
  type UploadError,
} from "@/lib/upload";

type ImageUploadFieldProps = {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  value: string | null;
  onChange: (url: string) => void;
  variant?: "avatar" | "document";
  required?: boolean;
  disabled?: boolean;
  /** Overrides the empty-state dropzone heading (defaults to the variant copy). */
  uploadTitle?: string;
  /** Maximum upload size in bytes (defaults to MAX_IMAGE_UPLOAD_BYTES). */
  maxBytes?: number;
  /** Lets a parent form disable its submit button while an upload is running. */
  onUploadingChange?: (uploading: boolean) => void;
};

/**
 * Shared Cloudinary image upload control used by the become-seller document
 * upload and the profile avatar upload. Uploads through src/lib/upload.ts.
 */
export default function ImageUploadField({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  variant = "document",
  required = true,
  disabled = false,
  uploadTitle,
  maxBytes = MAX_IMAGE_UPLOAD_BYTES,
  onUploadingChange,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const generatedId = useId();
  const inputId = `${id}-${generatedId}`;
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const shownError = uploadError ?? error;
  const describedBy = shownError
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file, { maxBytes });
    if (validationError) {
      setUploadError(validationError);
      toast.error(validationError);
      return;
    }

    setUploadError(null);
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const url = await uploadImage(file, { maxBytes });
      onChange(url);
      toast.success(
        variant === "avatar"
          ? "Profile photo uploaded. Save changes to apply it."
          : "Document uploaded successfully.",
      );
    } catch (caught) {
      const message =
        (caught as UploadError | Error)?.message ||
        "We couldn't upload that image. Please try again.";
      setUploadError(message);
      toast.error(message);
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  function clearImage() {
    setUploadError(null);
    onChange("");
  }

  const isDisabled = disabled || uploading;

  return (
    <div>
      <p className="text-xs font-semibold text-ink">
        {label}
        {required ? (
          <span className="text-rose-500" aria-hidden="true">
            {" "}
            *
          </span>
        ) : (
          <span className="ml-1.5 font-normal text-slate-400">Optional</span>
        )}
      </p>

      <div className="mt-2">
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          onChange={handleFileChange}
          disabled={isDisabled}
          aria-invalid={shownError ? true : undefined}
          aria-describedby={describedBy}
          className="sr-only"
        />

        {value ? (
          <div
            className={cn(
              "relative flex flex-col gap-3 sm:flex-row sm:items-center",
              variant === "document" &&
                "rounded-2xl border border-slate-200 bg-slate-50/70 p-3",
              variant === "avatar" && "items-start sm:items-center",
            )}
          >
            {variant === "avatar" ? (
              <span className="relative block size-20 shrink-0 overflow-hidden rounded-full bg-brand-50 ring-4 ring-brand-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={value}
                  alt="Profile photo preview"
                  className="size-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </span>
            ) : (
              <span className="relative block h-28 w-full shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-slate-200 sm:w-44">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={value}
                  alt="Uploaded document preview"
                  className="size-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </span>
            )}

            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={isDisabled}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploading ? (
                  <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                )}
                {uploading ? "Uploading…" : "Replace"}
              </button>
              <button
                type="button"
                onClick={clearImage}
                disabled={isDisabled}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
          </div>
        ) : (
          <label
            htmlFor={inputId}
            aria-disabled={isDisabled}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed bg-slate-50/60 px-4 text-center transition hover:border-brand-300 hover:bg-brand-50/60",
              shownError
                ? "border-rose-300 bg-rose-50/40"
                : "border-slate-300",
              isDisabled && "pointer-events-none cursor-not-allowed opacity-70",
              variant === "avatar" ? "gap-2 py-6" : "gap-2 py-8",
            )}
          >
            <span
              className={cn(
                "grid place-items-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-slate-200/80",
                variant === "avatar" ? "size-12" : "size-14",
              )}
            >
              {uploading ? (
                <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
              ) : variant === "avatar" ? (
                <ImagePlus className="size-5" aria-hidden="true" />
              ) : (
                <UploadCloud className="size-6" aria-hidden="true" />
              )}
            </span>
            <span className="text-sm font-semibold text-ink">
              {uploading
                ? "Uploading your image…"
                : (uploadTitle ??
                  (variant === "avatar"
                    ? "Upload a profile photo"
                    : "Upload your NID or business document"))}
            </span>
            <span className="max-w-xs text-xs leading-relaxed text-slate-500">
              Click to browse — JPG, PNG or WebP up to{" "}
              {Math.round(maxBytes / (1024 * 1024))} MB.
            </span>
          </label>
        )}
      </div>

      {shownError ? (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="mt-2 flex items-start gap-1.5 text-xs font-medium text-rose-600"
        >
          <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden="true" />
          {shownError}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-2 text-xs leading-relaxed text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

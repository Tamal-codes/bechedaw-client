"use client";

import {
  AlertCircle,
  ImagePlus,
  LoaderCircle,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useId, useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/format";
import {
  ACCEPTED_IMAGE_TYPES,
  uploadImage,
  validateImageFile,
  type UploadError,
} from "@/lib/upload";

const MAX_IMAGES = 5;
const MAX_BYTES = 2 * 1024 * 1024;

type ListingImageUploadFieldProps = {
  id: string;
  label?: string;
  images: string[];
  onChange: (images: string[]) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  disabled?: boolean;
  maxImages?: number;
  maxBytes?: number;
  onUploadingChange?: (uploading: boolean) => void;
};

/**
 * Multi-image Cloudinary upload control for seller listings. Supports up to
 * five images, validates each file and shows previews with remove buttons.
 */
export default function ListingImageUploadField({
  id,
  label = "Images",
  images,
  onChange,
  error,
  hint,
  required = true,
  disabled = false,
  maxImages = MAX_IMAGES,
  maxBytes = MAX_BYTES,
  onUploadingChange,
}: ListingImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const generatedId = useId();
  const inputId = `${id}-${generatedId}`;
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const shownError = uploadError ?? error;
  const isDisabled = disabled || uploading;
  const canAdd = images.length < maxImages;
  const describedBy = shownError
    ? `${inputId}-error`
    : hint
      ? `${inputId}-hint`
      : undefined;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (selectedFiles.length === 0) return;

    if (images.length >= maxImages) {
      const message = `You can upload up to ${maxImages} images.`;
      setUploadError(message);
      toast.error(message);
      return;
    }

    const remaining = maxImages - images.length;
    if (selectedFiles.length > remaining) {
      const message = `You can upload up to ${maxImages} images. You can add ${remaining} more ${
        remaining === 1 ? "image" : "images"
      }.`;
      setUploadError(message);
      toast.error(message);
      return;
    }

    for (const file of selectedFiles) {
      const validationError = validateImageFile(file, { maxBytes });
      if (validationError) {
        setUploadError(validationError);
        toast.error(validationError);
        return;
      }
    }

    const baseImages = images;
    const uploadedUrls: string[] = [];
    let failed = false;

    setUploadError(null);
    setUploading(true);
    onUploadingChange?.(true);

    try {
      for (const file of selectedFiles) {
        try {
          const url = await uploadImage(file, { maxBytes });
          uploadedUrls.push(url);
          onChange([...baseImages, ...uploadedUrls]);
        } catch (caught) {
          failed = true;
          const message =
            (caught as UploadError | Error)?.message ||
            "We couldn't upload that image. Please try again.";
          setUploadError(message);
          toast.error(message);
          break;
        }
      }

      if (!failed && uploadedUrls.length > 0) {
        toast.success(
          uploadedUrls.length === 1
            ? "Photo uploaded successfully."
            : `${uploadedUrls.length} photos uploaded successfully.`,
        );
      }
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  function removeImage(index: number) {
    if (isDisabled) return;
    setUploadError(null);
    onChange(images.filter((_, imageIndex) => imageIndex !== index));
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold text-ink">
          {label}
          {required ? (
            <span className="text-rose-500" aria-hidden="true">
              {" "}
              *
            </span>
          ) : null}
        </p>
        <span className="text-[11px] font-medium text-slate-400">
          {images.length} / {maxImages} photos
        </span>
      </div>

      <div className="mt-2 space-y-3">
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          multiple
          onChange={handleFileChange}
          disabled={isDisabled || !canAdd}
          aria-label={label}
          aria-invalid={shownError ? true : undefined}
          aria-describedby={describedBy}
          className="sr-only"
        />

        {images.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {images.map((url, index) => (
              <li
                key={`${url}-${index}`}
                className="relative aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Listing photo ${index + 1}`}
                  className="size-full object-cover"
                  referrerPolicy="no-referrer"
                />
                {index === 0 ? (
                  <span className="absolute left-2 top-2 rounded-full bg-ink/75 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
                    Cover
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  disabled={isDisabled}
                  aria-label={`Remove photo ${index + 1}`}
                  className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-white/90 text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {canAdd ? (
          <label
            htmlFor={inputId}
            aria-disabled={isDisabled}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 text-center transition hover:border-brand-300 hover:bg-brand-50/60",
              shownError && images.length === 0
                ? "border-rose-300 bg-rose-50/40"
                : "border-slate-300 bg-slate-50/60",
              isDisabled && "pointer-events-none cursor-not-allowed opacity-70",
              images.length > 0 ? "gap-1.5 py-5" : "gap-2 py-8",
            )}
          >
            <span
              className={cn(
                "grid place-items-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-slate-200/80",
                images.length > 0 ? "size-10" : "size-14",
              )}
            >
              {uploading ? (
                <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
              ) : images.length > 0 ? (
                <ImagePlus className="size-5" aria-hidden="true" />
              ) : (
                <UploadCloud className="size-6" aria-hidden="true" />
              )}
            </span>
            <span className="text-sm font-semibold text-ink">
              {uploading
                ? "Uploading photos…"
                : images.length > 0
                  ? "Add more photos"
                  : "Upload listing photos"}
            </span>
            <span className="max-w-xs text-xs leading-relaxed text-slate-500">
              Click to browse — JPG, PNG or WebP up to{" "}
              {Math.round(maxBytes / (1024 * 1024))} MB each. Add 1 to{" "}
              {maxImages} photos.
            </span>
          </label>
        ) : null}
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
        <p
          id={`${inputId}-hint`}
          className="mt-2 text-xs leading-relaxed text-slate-400"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}

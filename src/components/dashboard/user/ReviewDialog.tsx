"use client";

import { AlertCircle, LoaderCircle, Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import Modal from "@/components/dashboard/Modal";
import {
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { cn } from "@/lib/format";
import { submitReview } from "@/lib/services/user";
import type { Order, UserReview } from "@/lib/types/user";

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
};

const MAX_COMMENT_LENGTH = 600;
const MIN_COMMENT_LENGTH = 10;

type ReviewDialogProps = {
  order: Order;
  onClose: () => void;
  onSubmitted: (review: UserReview) => void;
};

type ReviewErrors = {
  rating?: string;
  comment?: string;
  form?: string;
};

/**
 * Rendered only while open (the parent mounts it conditionally), so every
 * opening starts with a fresh rating, comment and error state.
 */
export default function ReviewDialog({
  order,
  onClose,
  onSubmitted,
}: ReviewDialogProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<ReviewErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const previewRating = hoverRating || rating;
  const trimmedComment = comment.trim();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: ReviewErrors = {};
    if (rating < 1 || rating > 5) {
      nextErrors.rating = "Choose a star rating from 1 to 5.";
    }
    if (trimmedComment.length < MIN_COMMENT_LENGTH) {
      nextErrors.comment = `Tell us a little more about the item — at least ${MIN_COMMENT_LENGTH} characters.`;
    } else if (trimmedComment.length > MAX_COMMENT_LENGTH) {
      nextErrors.comment = `Keep your review under ${MAX_COMMENT_LENGTH} characters.`;
    }

    setErrors(nextErrors);
    if (nextErrors.rating || nextErrors.comment) return;

    setSubmitting(true);
    try {
      const result = await submitReview({
        orderId: order.id,
        rating,
        comment: trimmedComment,
      });
      onSubmitted(result.data);
    } catch (caught) {
      const message =
        caught instanceof Error && caught.message
          ? caught.message
          : "We couldn't submit your review. Please try again.";
      setErrors({ form: message });
      toast.error(message);
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open
      onClose={() => {
        if (!submitting) onClose();
      }}
      title="Leave a review"
      description={`Share how your experience was with “${order.listing.title}”.`}
      closeOnBackdrop={!submitting}
      hideCloseButton={submitting}
      footer={
        <>
          <button
            type="button"
            data-autofocus
            onClick={onClose}
            disabled={submitting}
            className={cn(secondaryButtonClass, "w-full sm:w-auto")}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="review-form"
            disabled={submitting}
            className={cn(primaryButtonClass, "w-full sm:w-auto")}
          >
            {submitting ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Star className="size-4" aria-hidden="true" />
            )}
            {submitting ? "Posting review…" : "Post review"}
          </button>
        </>
      }
    >
      <form id="review-form" noValidate onSubmit={handleSubmit} className="space-y-5">
        <div>
          <p id="review-rating-label" className="text-xs font-semibold text-ink">
            Your rating
            <span className="text-rose-500" aria-hidden="true"> *</span>
          </p>
          <div
            role="radiogroup"
            aria-labelledby="review-rating-label"
            aria-required="true"
            aria-invalid={errors.rating ? true : undefined}
            aria-describedby={errors.rating ? "review-rating-error" : undefined}
            onMouseLeave={() => setHoverRating(0)}
            className="mt-2 flex flex-wrap items-center gap-2"
          >
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={rating === value}
                  aria-label={`${value} star${value > 1 ? "s" : ""} — ${RATING_LABELS[value]}`}
                  onMouseEnter={() => setHoverRating(value)}
                  onFocus={() => setHoverRating(value)}
                  onClick={() => {
                    setRating(value);
                    setErrors((previous) => ({
                      ...previous,
                      rating: undefined,
                      form: undefined,
                    }));
                  }}
                  className="rounded-xl p-1 transition hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 active:scale-95"
                >
                  <Star
                    aria-hidden="true"
                    className={cn(
                      "size-8 transition-colors",
                      value <= previewRating
                        ? "fill-amber-400 text-amber-400"
                        : "fill-transparent text-slate-300",
                    )}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs font-semibold text-slate-500" aria-live="polite">
              {previewRating > 0
                ? RATING_LABELS[previewRating]
                : "Tap a star to rate"}
            </span>
          </div>
          {errors.rating ? (
            <p
              id="review-rating-error"
              role="alert"
              className="mt-2 flex items-start gap-1.5 text-xs font-medium text-rose-600"
            >
              <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden="true" />
              {errors.rating}
            </p>
          ) : null}
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="review-comment" className="text-xs font-semibold text-ink">
              Your review
              <span className="text-rose-500" aria-hidden="true"> *</span>
            </label>
            <span
              className={cn(
                "text-[11px] font-medium tabular-nums",
                comment.length > MAX_COMMENT_LENGTH
                  ? "text-rose-600"
                  : "text-slate-400",
              )}
            >
              {comment.length}/{MAX_COMMENT_LENGTH}
            </span>
          </div>
          <textarea
            id="review-comment"
            value={comment}
            onChange={(event) => {
              setComment(event.target.value);
              setErrors((previous) => ({
                ...previous,
                comment: undefined,
                form: undefined,
              }));
            }}
            rows={4}
            placeholder="How was the item's condition? How was the seller's communication and packaging?"
            aria-invalid={errors.comment ? true : undefined}
            aria-describedby={
              errors.comment ? "review-comment-error" : "review-comment-hint"
            }
            className={cn(
              "mt-2 w-full resize-y rounded-2xl border bg-white px-4 py-3.5 text-sm leading-relaxed text-ink outline-none transition placeholder:text-slate-400 focus:ring-4",
              errors.comment
                ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
                : "border-slate-200 focus:border-brand-400 focus:ring-brand-100",
            )}
          />
          {errors.comment ? (
            <p
              id="review-comment-error"
              role="alert"
              className="mt-2 flex items-start gap-1.5 text-xs font-medium text-rose-600"
            >
              <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden="true" />
              {errors.comment}
            </p>
          ) : (
            <p id="review-comment-hint" className="mt-2 text-xs leading-relaxed text-slate-400">
              Reviews are public and help other buyers shop with confidence. Only
              leave a review once you&apos;ve received the item.
            </p>
          )}
        </div>

        {errors.form ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium leading-relaxed text-rose-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {errors.form}
          </div>
        ) : null}
      </form>
    </Modal>
  );
}

"use client";

import { Heart, Quote, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type Testimonial = {
  reviewerName: string;
  reviewerImage: string | null;
  rating: number;
  comment: string;
  listingTitle: string | null;
};

type TestimonialsState =
  | { status: "loading" }
  | { status: "hidden" }
  | { status: "ready"; testimonials: Testimonial[] };

function extractTestimonials(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object" && "data" in payload) {
    const nested = (payload as { data?: unknown }).data;
    if (Array.isArray(nested)) return nested;
  }
  return [];
}

function normalizeTestimonial(item: unknown): Testimonial | null {
  if (!item || typeof item !== "object") return null;

  const record = item as Record<string, unknown>;
  const reviewerName =
    typeof record.reviewerName === "string" ? record.reviewerName.trim() : "";
  const comment =
    typeof record.comment === "string" ? record.comment.trim() : "";

  if (!reviewerName || !comment) return null;

  const numericRating = Number(record.rating);
  const rating = Number.isFinite(numericRating)
    ? Math.max(0, Math.min(5, numericRating))
    : 0;
  const reviewerImage =
    typeof record.reviewerImage === "string" && record.reviewerImage.trim()
      ? record.reviewerImage.trim()
      : null;
  const listingTitle =
    typeof record.listingTitle === "string" && record.listingTitle.trim()
      ? record.listingTitle.trim()
      : null;

  return {
    reviewerName,
    reviewerImage,
    rating,
    comment,
    listingTitle,
  };
}

function normalizeTestimonials(payload: unknown): Testimonial[] {
  return extractTestimonials(payload)
    .map(normalizeTestimonial)
    .filter((item): item is Testimonial => item !== null);
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]?.charAt(0) ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.charAt(0) ?? "") : "";
  return `${first}${last}`.toUpperCase() || "?";
}

function ReviewerAvatar({
  name,
  image,
}: {
  name: string;
  image: string | null;
}) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(image) && !failed;

  return (
    <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold tracking-wide text-white shadow-[0_8px_20px_-8px_rgba(29,78,245,0.65)] ring-2 ring-white">
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image ?? ""}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        initialsFor(name)
      )}
    </span>
  );
}

function TestimonialStars({ rating }: { rating: number }) {
  const safeRating = Math.max(0, Math.min(5, rating));

  return (
    <span className="inline-flex items-center gap-2">
      <span
        role="img"
        aria-label={`${safeRating.toFixed(1)} out of 5 stars`}
        className="inline-flex items-center gap-0.5"
      >
        {Array.from({ length: 5 }, (_, index) => {
          const fill = Math.max(0, Math.min(1, safeRating - index));

          return (
            <span key={index} className="relative inline-flex">
              <Star
                aria-hidden="true"
                className="size-4 fill-slate-200 text-slate-200"
              />
              {fill > 0 ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 overflow-hidden"
                  style={{ width: `${fill * 100}%` }}
                >
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                </span>
              ) : null}
            </span>
          );
        })}
      </span>
      <span className="text-xs font-semibold text-slate-600">
        {safeRating.toFixed(1)}
      </span>
    </span>
  );
}

function TestimonialsSkeleton() {
  return (
    <div role="status" aria-live="polite" className="mt-12 lg:mt-14">
      <span className="sr-only">Loading community testimonials…</span>
      <div
        aria-hidden="true"
        className="flex flex-wrap justify-center gap-5"
      >
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.834rem)]"
          >
            <div className="flex h-full min-h-[264px] flex-col rounded-[1.75rem] border border-slate-200/70 bg-white/85 p-6 shadow-[0_20px_50px_-36px_rgba(11,23,69,0.25)] sm:p-7">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: 5 }, (_, star) => (
                  <span
                    key={star}
                    className="size-4 animate-pulse rounded-md bg-slate-200/80"
                  />
                ))}
                <span className="ml-1.5 h-4 w-8 animate-pulse rounded-full bg-slate-100" />
              </div>
              <div className="mt-5 space-y-2.5">
                <div className="h-3.5 w-full animate-pulse rounded-full bg-slate-100" />
                <div className="h-3.5 w-11/12 animate-pulse rounded-full bg-slate-100" />
                <div className="h-3.5 w-4/5 animate-pulse rounded-full bg-slate-100" />
                <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-slate-100" />
              </div>
              <div className="mt-auto flex items-center gap-3 border-t border-slate-100 pt-5">
                <span className="size-11 shrink-0 animate-pulse rounded-full bg-slate-200/80" />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="h-3.5 w-28 max-w-full animate-pulse rounded-full bg-slate-200/80" />
                  <div className="h-3 w-36 max-w-full animate-pulse rounded-full bg-slate-100" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CommunityTestimonials() {
  const [state, setState] = useState<TestimonialsState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    async function loadTestimonials() {
      try {
        const payload = await apiFetch<unknown>("/reviews/testimonials");
        const testimonials = normalizeTestimonials(payload);

        if (cancelled) return;
        setState(
          testimonials.length > 0
            ? { status: "ready", testimonials }
            : { status: "hidden" },
        );
      } catch {
        if (!cancelled) setState({ status: "hidden" });
      }
    }

    void loadTestimonials();

    return () => {
      cancelled = true;
    };
  }, []);

  if (state.status === "hidden") return null;

  const isLoading = state.status === "loading";

  return (
    <section
      aria-labelledby="testimonials-title"
      aria-busy={isLoading}
      className="relative isolate overflow-hidden pb-14 pt-10 sm:pb-16 sm:pt-12 lg:pb-20 lg:pt-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-10 -z-10 size-96 rounded-full bg-brand-200/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-10 -z-10 size-80 rounded-full bg-amber-100/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 shadow-sm backdrop-blur">
            <Heart className="size-3.5" aria-hidden="true" />
            Community stories
          </span>
          <h2
            id="testimonials-title"
            className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
          >
            What our community says
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            Real notes from buyers and sellers who&apos;ve found something worth
            keeping on Bechedaw.
          </p>
        </div>

        {isLoading ? (
          <TestimonialsSkeleton />
        ) : (
          <ul className="mt-12 flex flex-wrap justify-center gap-5 lg:mt-14">
            {state.testimonials.map((testimonial, index) => (
              <li
                key={`${testimonial.reviewerName}-${index}`}
                className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.834rem)]"
              >
                <figure className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white p-6 shadow-[0_20px_50px_-36px_rgba(11,23,69,0.3)] transition duration-300 hover:-translate-y-1.5 hover:border-brand-200 hover:shadow-[0_30px_60px_-34px_rgba(29,78,245,0.32)] sm:p-7">
                  <Quote
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="pointer-events-none absolute -right-2 -top-2 size-24 text-brand-50 transition duration-300 group-hover:scale-110 group-hover:text-brand-100/80"
                  />

                  <TestimonialStars rating={testimonial.rating} />

                  <blockquote className="relative mt-4 flex-1 text-[15px] leading-relaxed text-slate-600">
                    {testimonial.comment}
                  </blockquote>

                  <figcaption className="relative mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
                    <ReviewerAvatar
                      name={testimonial.reviewerName}
                      image={testimonial.reviewerImage}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {testimonial.reviewerName}
                      </p>
                      {testimonial.listingTitle ? (
                        <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
                          <span
                            aria-hidden="true"
                            className="size-1.5 shrink-0 rounded-full bg-emerald-500"
                          />
                          <span className="truncate">
                            Bought {testimonial.listingTitle}
                          </span>
                        </p>
                      ) : null}
                    </div>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

"use client";

import {
  ArrowUpRight,
  ImageOff,
  MapPin,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { primaryButtonClass } from "@/components/dashboard/styles";
import WishlistHeartButton from "@/components/listings/WishlistHeartButton";
import { cn } from "@/lib/format";

/**
 * Accepts the public API `Listing` shape (structurally assignable). The
 * optional legacy aliases keep the dashboard wishlist cards working with their
 * existing summary data.
 */
export type ListingCardData = {
  _id?: string;
  id?: string;
  title: string;
  description?: string | null;
  images?: ReadonlyArray<string | null | undefined> | null;
  image?: string | null;
  price: number;
  condition?: string | null;
  location?: string | null;
  categoryName?: string | null;
  category?: string | null;
  status?: string | null;
};

type ListingCardProps = {
  listing: ListingCardData;
  /** Defaults to `/listings/[listing id]`. */
  href?: string;
  /** Optional overlay control rendered on the top-right of the image. */
  action?: ReactNode;
  showStatus?: boolean;
  /** Shows the wishlist heart toggle overlay. Defaults to true. */
  showWishlistButton?: boolean;
  className?: string;
};

const BDT_FORMATTER = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 0,
});

const CONDITION_STYLES: Record<string, { label: string; className: string }> = {
  new: {
    label: "New",
    className: "bg-emerald-600 text-white",
  },
  "like-new": {
    label: "Like new",
    className: "bg-sky-600 text-white",
  },
  used: {
    label: "Used",
    className: "bg-amber-400 text-amber-950",
  },
  refurbished: {
    label: "Refurbished",
    className: "bg-violet-600 text-white",
  },
};

function formatPrice(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `৳ ${BDT_FORMATTER.format(safe)}`;
}

function titleCase(value: string): string {
  return value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function resolveCondition(condition?: string | null) {
  const raw = condition?.trim();
  if (!raw) return null;

  const key = raw.toLowerCase().replace(/[\s_]+/g, "-");
  return (
    CONDITION_STYLES[key] ?? {
      label: titleCase(raw),
      className: "bg-slate-700 text-white",
    }
  );
}

export default function ListingCard({
  listing,
  href,
  action,
  showStatus = false,
  showWishlistButton = true,
  className,
}: ListingCardProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);

  const listingId = listing._id?.trim() || listing.id?.trim() || "";
  const target = href ?? `/listings/${listingId}`;
  const title = listing.title?.trim() || "Untitled listing";
  const description =
    listing.description?.trim() || "No description provided.";
  const category =
    listing.categoryName?.trim() || listing.category?.trim() || "";
  const location = listing.location?.trim() || "";
  const condition = resolveCondition(listing.condition);
  const imageSrc =
    listing.images?.find(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0,
    )?.trim() ||
    listing.image?.trim() ||
    "";
  const showImage = Boolean(imageSrc) && failedImage !== imageSrc;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-36px_rgba(11,23,69,0.35)] transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_28px_70px_-36px_rgba(11,23,69,0.45)]",
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-brand-50">
        {showImage ? (
          <Image
            src={imageSrc}
            alt={title}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            onError={() => setFailedImage(imageSrc)}
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid size-full place-items-center bg-gradient-to-br from-brand-50 to-brand-100/70 text-brand-300">
            <ImageOff className="size-9" aria-hidden="true" />
            <span className="sr-only">No image available</span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-brand-950/35 via-brand-950/10 to-transparent"
        />

        {category ? (
          <span className="absolute left-3 top-3 max-w-[65%] truncate rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100 backdrop-blur">
            {category}
          </span>
        ) : null}

        {condition ? (
          <span
            className={cn(
              "absolute bottom-3 left-3 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none shadow-sm",
              condition.className,
            )}
          >
            {condition.label}
          </span>
        ) : null}

        {showWishlistButton || action ? (
          <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
            {action}
            {showWishlistButton ? (
              <WishlistHeartButton
                listingId={listingId}
                listingTitle={title}
                listingSnapshot={{
                  title,
                  description,
                  images: listing.images?.filter(
                    (value): value is string =>
                      typeof value === "string" && value.trim().length > 0,
                  ),
                  image: imageSrc,
                  price: listing.price,
                  condition: listing.condition ?? undefined,
                  location: listing.location ?? undefined,
                  categoryName: category || undefined,
                }}
              />
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="truncate text-base font-semibold tracking-[-0.02em] text-ink">
          <Link
            href={target}
            className="rounded-sm outline-none transition group-hover:text-brand-700 focus-visible:underline focus-visible:ring-2 focus-visible:ring-brand-400"
          >
            {title}
          </Link>
        </h3>

        <p className="mt-1 text-lg font-semibold tracking-[-0.035em] text-brand-700">
          {formatPrice(listing.price)}
        </p>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
          {description}
        </p>

        <div className="mt-3 flex min-h-5 items-center justify-between gap-2">
          <p className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
            <MapPin
              className="size-3.5 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <span className="truncate">
              {location || "Location not specified"}
            </span>
          </p>
          {showStatus && listing.status ? (
            <StatusBadge
              status={listing.status}
              kind="listing"
              className="shrink-0"
            />
          ) : null}
        </div>

        <div className="mt-auto pt-4">
          <Link
            href={target}
            className={cn(primaryButtonClass, "group/btn w-full")}
          >
            View Details
            <ArrowUpRight
              className="size-4 transition group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

"use client";

import { ImageOff, MapPin } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { cn, formatBDT } from "@/lib/format";

export type ListingCardData = {
  id: string;
  title: string;
  price: number;
  image?: string | null;
  category?: string | null;
  condition?: string | null;
  location?: string | null;
  status?: string | null;
};

type ListingCardProps = {
  listing: ListingCardData;
  /** Defaults to the public listing details route. */
  href?: string;
  /** Optional overlay control rendered on the top-right of the image (e.g. wishlist remove). */
  action?: ReactNode;
  showStatus?: boolean;
  className?: string;
};

export default function ListingCard({
  listing,
  href,
  action,
  showStatus = false,
  className,
}: ListingCardProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const target = href ?? `/listings/${listing.id}`;
  const image = listing.image?.trim() || "";
  const showImage = Boolean(image) && failedImage !== image;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-36px_rgba(11,23,69,0.35)] transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_28px_70px_-36px_rgba(11,23,69,0.45)]",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-50">
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={listing.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailedImage(image)}
            className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid size-full place-items-center bg-gradient-to-br from-brand-50 to-brand-100/70 text-brand-300">
            <ImageOff className="size-9" aria-hidden="true" />
            <span className="sr-only">No image available</span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-950/45 via-brand-950/10 to-transparent"
        />

        <Link
          href={target}
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0"
        />

        {listing.category ? (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-brand-700 shadow-sm ring-1 ring-brand-100 backdrop-blur">
            {listing.category}
          </span>
        ) : null}

        {action ? (
          <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
            {action}
          </div>
        ) : null}

        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2">
          {listing.condition ? (
            <span className="rounded-full bg-brand-950/55 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-sm">
              {listing.condition}
            </span>
          ) : null}
          {showStatus && listing.status ? (
            <StatusBadge
              status={listing.status}
              kind="listing"
              className="shadow-sm"
            />
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug tracking-[-0.02em] text-ink">
          <Link
            href={target}
            className="rounded-sm outline-none transition group-hover:text-brand-700 focus-visible:underline focus-visible:ring-2 focus-visible:ring-brand-400"
          >
            {listing.title}
          </Link>
        </h3>

        <p className="mt-2 text-lg font-semibold tracking-[-0.035em] text-brand-700">
          {formatBDT(listing.price)}
        </p>

        <div className="mt-3 flex flex-1 items-end">
          {listing.location ? (
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="line-clamp-1">{listing.location}</span>
            </p>
          ) : (
            <span className="sr-only">No location listed</span>
          )}
        </div>
      </div>
    </article>
  );
}

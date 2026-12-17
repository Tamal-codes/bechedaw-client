"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/format";

type ListingThumbProps = {
  image?: string | null;
  title: string;
  className?: string;
};

/** Small listing thumbnail with a graceful fallback for broken/missing images. */
export default function ListingThumb({
  image,
  title,
  className,
}: ListingThumbProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const src = image?.trim() || "";
  const showImage = Boolean(src) && failedImage !== src;

  return (
    <span
      className={cn(
        "grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-50 text-brand-300 ring-1 ring-slate-200/70",
        className,
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={title ? `${title} thumbnail` : ""}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedImage(src)}
          className="size-full object-cover"
        />
      ) : (
        <ImageOff className="size-4" aria-hidden="true" />
      )}
    </span>
  );
}

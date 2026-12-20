"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/format";

type ListingImageProps = {
  src?: string | null;
  alt: string;
  className?: string;
  iconClassName?: string;
  sizes?: string;
  priority?: boolean;
};

/**
 * Listing image with a graceful fallback for missing or broken URLs.
 * Uses a plain img so seller-uploaded hosts work without extra config.
 */
export default function ListingImage({
  src,
  alt,
  className,
  iconClassName,
}: ListingImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const safeSrc = src?.trim() || "";
  const showImage = Boolean(safeSrc) && failedSrc !== safeSrc;

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-brand-50",
        className,
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={safeSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(safeSrc)}
          className="size-full object-cover"
        />
      ) : (
        <div className="grid size-full place-items-center bg-gradient-to-br from-brand-50 to-brand-100/70 text-brand-300">
          <ImageOff
            className={cn("size-9", iconClassName)}
            aria-hidden="true"
          />
          <span className="sr-only">No image available</span>
        </div>
      )}
    </div>
  );
}

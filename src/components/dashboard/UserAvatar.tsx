"use client";

import { useState } from "react";
import { cn, initials } from "@/lib/format";

type AvatarSize = "sm" | "md" | "lg" | "xl";

type UserAvatarProps = {
  name: string;
  image?: string | null;
  size?: AvatarSize;
  className?: string;
};

const SIZES: Record<AvatarSize, { px: number; text: string }> = {
  sm: { px: 32, text: "text-[11px]" },
  md: { px: 40, text: "text-sm" },
  lg: { px: 56, text: "text-lg" },
  xl: { px: 88, text: "text-2xl" },
};

export default function UserAvatar({
  name,
  image,
  size = "md",
  className,
}: UserAvatarProps) {
  // Remember which URL failed so a new image gets a fresh chance to load
  // without needing to reset state inside an effect.
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const dimensions = SIZES[size];
  const src = image?.trim() || "";
  const showImage = Boolean(src) && failedImage !== src;

  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-brand-600 font-semibold text-white ring-2 ring-white",
        dimensions.text,
        className,
      )}
      style={{ width: dimensions.px, height: dimensions.px }}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          width={dimensions.px}
          height={dimensions.px}
          referrerPolicy="no-referrer"
          onError={() => setFailedImage(src)}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </span>
  );
}

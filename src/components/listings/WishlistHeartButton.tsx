"use client";

import { Heart, LoaderCircle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { cn } from "@/lib/format";
import type { WishlistItem } from "@/lib/types/user";

type WishlistHeartButtonProps = {
  listingId?: string | null;
  listingTitle?: string;
  listingSnapshot?: Partial<WishlistItem>;
  variant?: "overlay" | "inline";
  className?: string;
};

const OVERLAY_CLASS =
  "grid size-10 place-items-center rounded-full bg-white/95 text-slate-500 shadow-md ring-1 ring-slate-200/70 backdrop-blur transition hover:scale-105 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100";

const INLINE_CLASS =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:cursor-not-allowed disabled:opacity-60";

export default function WishlistHeartButton({
  listingId,
  listingTitle,
  listingSnapshot,
  variant = "overlay",
  className,
}: WishlistHeartButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    isAuthenticated,
    sessionPending,
    pendingIds,
    isWishlisted,
    toggle,
  } = useWishlist();

  const id = listingId?.trim() ?? "";
  if (!id) return null;

  const wishlisted = isWishlisted(id);
  const pending = pendingIds.has(id);
  const busy = pending || sessionPending;
  const label = wishlisted
    ? `Remove ${listingTitle ? `“${listingTitle}” ` : ""}from wishlist`
    : `Add ${listingTitle ? `“${listingTitle}” ` : ""}to wishlist`;

  function handleClick() {
    if (!id || busy) return;
    if (!isAuthenticated) {
      const next = pathname || "/";
      router.push(`/login?next=${encodeURIComponent(next)}`);
      return;
    }
    void toggle(id, listingTitle, listingSnapshot);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-label={label}
      aria-pressed={wishlisted}
      title={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      className={cn(
        variant === "overlay" ? OVERLAY_CLASS : INLINE_CLASS,
        wishlisted &&
          (variant === "overlay"
            ? "text-rose-500 ring-rose-200/80"
            : "border-rose-200 bg-rose-50 text-rose-600"),
        className,
      )}
    >
      {pending ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Heart
          className={cn(
            variant === "inline" ? "size-5" : "size-4",
            wishlisted && "fill-current",
          )}
          aria-hidden="true"
        />
      )}
      {variant === "inline" ? (
        <span>{wishlisted ? "Saved" : "Save"}</span>
      ) : null}
    </button>
  );
}

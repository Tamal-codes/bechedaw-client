"use client";

import { HeartOff, LoaderCircle, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import DemoDataNotice from "@/components/dashboard/DemoDataNotice";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import PageHeader from "@/components/dashboard/PageHeader";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import ListingCard from "@/components/listings/ListingCard";
import { cn } from "@/lib/format";
import { getWishlist, toggleWishlist } from "@/lib/services/user";
import type { WishlistItem } from "@/lib/types/user";

function WishlistSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading your wishlist"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 2xl:grid-cols-4"
    >
      <span className="sr-only">Loading your wishlist…</span>
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className={cn(panelClass, "overflow-hidden")}
        >
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="space-y-3 p-4 sm:p-5">
            <Skeleton className="h-4 w-4/5 rounded-md" />
            <Skeleton className="h-5 w-28 rounded-md" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

type WishlistResult = {
  key: string;
  items: WishlistItem[];
  isMock: boolean;
};

export default function WishlistView() {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `wishlist-${reloadKey}`;
  const [result, setResult] = useState<WishlistResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );
  const [removingId, setRemovingId] = useState<string | null>(null);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  useEffect(() => {
    let cancelled = false;

    getWishlist()
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          items: response.data,
          isMock: response.isMock,
        });
        setError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError({
          key: requestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load your wishlist right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const items = current?.items ?? [];
  const isMock = current?.isMock ?? false;

  function retry() {
    setError(null);
    setReloadKey((value) => value + 1);
  }

  async function handleRemove(listing: WishlistItem) {
    if (removingId) return;
    setRemovingId(listing.id);
    try {
      const response = await toggleWishlist(listing.id);
      setResult((previous) => {
        if (!previous || previous.key !== requestKey) return previous;
        return {
          ...previous,
          items: previous.items.filter((item) => item.id !== listing.id),
        };
      });
      toast.success(
        response.isMock
          ? `Removed “${listing.title}” from your wishlist (preview only).`
          : `Removed “${listing.title}” from your wishlist.`,
      );
    } catch (caught) {
      toast.error(
        caught instanceof Error && caught.message
          ? caught.message
          : "We couldn't remove that listing. Please try again.",
      );
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Saved finds"
        title="My Wishlist"
        description="Pre-loved pieces you've saved for later. Come back any time — your wishlist stays synced to your account."
        action={
          <Link href="/listings" className={secondaryButtonClass}>
            <ShoppingBag className="size-4" aria-hidden="true" />
            Browse listings
          </Link>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load your wishlist"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <DemoDataNotice
            show={isMock}
            message="Preview data — the wishlist API isn't connected yet, so these saved listings use sample data from src/lib/mock. Removing an item updates this preview only."
          />

          {loading ? (
            <WishlistSkeleton />
          ) : items.length === 0 ? (
            <section className={cn(panelClass, "p-4 sm:p-6")}>
              <EmptyState
                icon={HeartOff}
                title="Your wishlist is empty"
                description="Tap the heart on any listing to save it here for later. Saved finds stay in one place so you can compare prices and come back when you're ready."
                action={
                  <Link href="/listings" className={primaryButtonClass}>
                    <ShoppingBag className="size-4" aria-hidden="true" />
                    Browse listings
                  </Link>
                }
              />
            </section>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-slate-500">
                  <span className="font-semibold text-ink">
                    {items.length}
                  </span>{" "}
                  saved {items.length === 1 ? "listing" : "listings"}
                </p>
                <p className="text-xs text-slate-400">
                  Remove an item any time with the heart button.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 2xl:grid-cols-4">
                {items.map((item) => {
                  const removing = removingId === item.id;
                  return (
                    <ListingCard
                      key={item.id}
                      listing={item}
                      href={`/listings/${item.id}`}
                      action={
                        <button
                          type="button"
                          onClick={() => void handleRemove(item)}
                          disabled={Boolean(removingId)}
                          aria-label={`Remove ${item.title} from wishlist`}
                          title="Remove from wishlist"
                          className="grid size-10 place-items-center rounded-full bg-white/95 text-rose-500 shadow-md ring-1 ring-slate-200/70 backdrop-blur transition hover:scale-105 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:scale-100"
                        >
                          {removing ? (
                            <LoaderCircle
                              className="size-4 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <HeartOff className="size-4" aria-hidden="true" />
                          )}
                        </button>
                      }
                    />
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

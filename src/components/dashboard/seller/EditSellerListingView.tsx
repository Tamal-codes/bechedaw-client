"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import ErrorState from "@/components/dashboard/ErrorState";
import PageHeader from "@/components/dashboard/PageHeader";
import SellerListingForm from "@/components/dashboard/seller/SellerListingForm";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import {
  panelClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { cn } from "@/lib/format";
import {
  getSellerListing,
  type SellerListing,
} from "@/lib/services/seller";

type ListingResult = {
  key: string;
  listing: SellerListing;
};

function ListingFormSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading listing"
      className={cn(panelClass, "p-5 sm:p-6")}
    >
      <span className="sr-only">Loading listing…</span>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Skeleton className="h-3 w-16 rounded-md" />
          <Skeleton className="h-12 w-full rounded-2xl" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Skeleton className="h-3 w-24 rounded-md" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-3 w-20 rounded-md" />
            <Skeleton className="h-12 w-full rounded-2xl" />
          </div>
        ))}
        <div className="space-y-2 sm:col-span-2">
          <Skeleton className="h-3 w-16 rounded-md" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">
        <Skeleton className="h-11 w-24 rounded-full" />
        <Skeleton className="h-11 w-32 rounded-full" />
      </div>
    </div>
  );
}

export default function EditSellerListingView({
  listingId,
}: {
  listingId: string;
}) {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState<ListingResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  const requestKey = `${listingId}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getSellerListing(listingId)
      .then((listing) => {
        if (cancelled) return;
        setResult({ key: requestKey, listing });
        setError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError({
          key: requestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load that listing right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [listingId, reloadKey, requestKey]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  function retry() {
    setError(null);
    setReloadKey((value) => value + 1);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Seller workspace"
        title="Edit listing"
        description="Update the details of your listing. Changes to a rejected listing send it back for admin review."
        action={
          <Link
            href="/dashboard/seller/listings"
            className={secondaryButtonClass}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to listings
          </Link>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load this listing"
          message={errorMessage}
          onRetry={retry}
        />
      ) : loading ? (
        <ListingFormSkeleton />
      ) : current ? (
        <SellerListingForm
          key={current.listing._id}
          mode="edit"
          listingId={listingId}
          initialListing={current.listing}
        />
      ) : null}
    </div>
  );
}

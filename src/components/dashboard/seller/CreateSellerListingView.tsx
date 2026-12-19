"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import PageHeader from "@/components/dashboard/PageHeader";
import SellerListingForm from "@/components/dashboard/seller/SellerListingForm";
import { secondaryButtonClass } from "@/components/dashboard/styles";

export default function CreateSellerListingView() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Seller workspace"
        title="Create a listing"
        description="Add photos, pricing and clear details for the item you want to sell. Listings are reviewed by an admin before going live."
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

      <SellerListingForm mode="create" />
    </div>
  );
}

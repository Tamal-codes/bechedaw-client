import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SampleSection from "@/components/dashboard/SampleSection";

export const instant = false;

export const metadata: Metadata = {
  title: "Seller Workspace",
};

const SELLER_SECTIONS: Record<string, { title: string; description: string }> = {
  listings: {
    title: "My Listings",
    description:
      "Manage the items you have for sale — edit details, update prices and track performance.",
  },
  "listings/create": {
    title: "Create Listing",
    description:
      "List a new pre-loved item with photos, pricing and a clear description buyers can trust.",
  },
  sales: {
    title: "My Sales",
    description:
      "Follow orders sold through your storefront and keep buyers updated on delivery.",
  },
  purchases: {
    title: "My Purchases",
    description:
      "Items you've bought as a seller, all in one place.",
  },
  profile: {
    title: "Seller Profile",
    description:
      "Manage your storefront and seller account details.",
  },
};

export default async function SellerSectionPage({
  params,
}: {
  params: Promise<{ section: string[] }>;
}) {
  const { section } = await params;
  const entry = SELLER_SECTIONS[section.join("/")];

  if (!entry) {
    notFound();
  }

  return (
    <SampleSection
      title={entry.title}
      description={entry.description}
      homeHref="/dashboard/seller"
      workspaceLabel="Seller workspace"
    />
  );
}

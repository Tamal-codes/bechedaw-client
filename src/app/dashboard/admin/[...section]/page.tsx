import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SampleSection from "@/components/dashboard/SampleSection";
import { requireRole } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Workspace",
};

const ADMIN_SECTIONS: Record<string, { title: string; description: string }> = {
  users: {
    title: "Users",
    description:
      "Search community members, review account activity and manage access from one place.",
  },
  sellers: {
    title: "Sellers",
    description:
      "Review seller applications, approve new storefronts and keep an eye on active sellers.",
  },
  listings: {
    title: "Listings",
    description:
      "Moderate marketplace listings, review reported items and keep product quality high.",
  },
  categories: {
    title: "Categories",
    description:
      "Organize the categories buyers browse so every listing is easy to find.",
  },
  orders: {
    title: "Orders",
    description:
      "Oversee orders across the platform, follow delivery issues and help resolve disputes.",
  },
  transactions: {
    title: "Transactions",
    description:
      "Track payments, refunds and seller payouts across Bechedaw.com.",
  },
  reviews: {
    title: "Reviews",
    description:
      "Moderate community reviews and keep feedback honest and helpful.",
  },
  profile: {
    title: "Admin Profile",
    description:
      "Your administrator account details for Bechedaw.com.",
  },
};

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string[] }>;
}) {
  await requireRole(["admin"]);
  const { section } = await params;
  const [slug, ...rest] = section;

  if (!slug || rest.length > 0) {
    notFound();
  }

  const entry = ADMIN_SECTIONS[slug];
  if (!entry) {
    notFound();
  }

  return (
    <SampleSection
      title={entry.title}
      description={entry.description}
      homeHref="/dashboard/admin"
      workspaceLabel="Admin workspace"
    />
  );
}

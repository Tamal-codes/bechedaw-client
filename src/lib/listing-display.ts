export type ConditionDisplay = {
  label: string;
  className: string;
};

const CONDITION_STYLES: Record<string, ConditionDisplay> = {
  new: { label: "New", className: "bg-emerald-600 text-white" },
  "like-new": { label: "Like new", className: "bg-sky-600 text-white" },
  used: { label: "Used", className: "bg-amber-400 text-amber-950" },
  refurbished: { label: "Refurbished", className: "bg-violet-600 text-white" },
};

function titleCase(value: string): string {
  return value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function getConditionDisplay(
  condition?: string | null,
): ConditionDisplay | null {
  const raw = condition?.trim();
  if (!raw) return null;

  const key = raw.toLowerCase().replace(/[\s_]+/g, "-");
  return (
    CONDITION_STYLES[key] ?? {
      label: titleCase(raw),
      className: "bg-slate-700 text-white",
    }
  );
}

type SellerLike = {
  sellerName?: string | null;
  sellerBusinessName?: string | null;
  seller?: {
    name?: string | null;
    businessName?: string | null;
  } | null;
};

/**
 * Resolves the public seller label for a listing. Prefers the storefront
 * business name when available, then the seller's personal name.
 */
export function getListingSellerName(listing: SellerLike): string {
  const businessName =
    listing.sellerBusinessName?.trim() ||
    listing.seller?.businessName?.trim() ||
    "";
  const personalName =
    listing.sellerName?.trim() || listing.seller?.name?.trim() || "";

  return businessName || personalName || "Bechedaw seller";
}

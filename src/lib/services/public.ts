import { apiGet } from "@/lib/api";
import type { Listing } from "@/types/listing";

export async function getFeaturedListings(limit = 8): Promise<Listing[]> {
  const listings = await apiGet<Listing[]>(
    `/listings/featured?limit=${encodeURIComponent(limit)}`,
  );

  return Array.isArray(listings) ? listings : [];
}

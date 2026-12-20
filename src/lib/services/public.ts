import { apiGet } from "@/lib/api";
import type { Listing } from "@/types/listing";

export type PublicCategory = {
  _id: string;
  name: string;
  description: string;
  image: string | null;
  listingCount: number;
};

export type PublicListing = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: string;
  location: string;
  categoryName: string;
  views: number;
  createdAt: string;
};

export const LISTING_PAGE_SIZE = 12;

export const LISTING_CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like new" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
] as const;

export const LISTING_SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price low to high" },
  { value: "price_desc", label: "Price high to low" },
  { value: "popular", label: "Most popular" },
] as const;

export type ListingSort = (typeof LISTING_SORT_OPTIONS)[number]["value"];
export type ListingCondition = (typeof LISTING_CONDITIONS)[number]["value"];

export type PublicListingsQuery = {
  search?: string;
  category?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  condition?: string;
  location?: string;
  sort?: string;
  page?: number;
  limit?: number;
};

export type PublicListingsPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PublicListingsResult = {
  listings: PublicListing[];
  pagination: PublicListingsPagination;
};

const CATEGORIES_CACHE_TTL_MS = 5 * 60 * 1000;

let categoriesCache: { data: PublicCategory[]; expiresAt: number } | null =
  null;
let categoriesRequest: Promise<PublicCategory[]> | null = null;

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function text(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return fallback;
}

function nullableText(value: unknown): string | null {
  const result = text(value);
  return result ? result : null;
}

function numberValue(value: unknown, fallback = 0): number {
  if (value === null || value === undefined || value === "") return fallback;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeId(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);

  const record = asRecord(value);
  if (typeof record.$oid === "string") return record.$oid.trim();
  if (record._id !== undefined) return normalizeId(record._id);
  if (record.id !== undefined) return normalizeId(record.id);
  return "";
}

function normalizeImages(value: unknown, fallback?: unknown): string[] {
  const list = Array.isArray(value) ? value : [];
  const images = list
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);

  if (images.length > 0) return images;

  const single = text(fallback);
  return single ? [single] : [];
}

function normalizeCategoryName(record: Record<string, unknown>): string {
  const direct = text(record.categoryName);
  if (direct) return direct;

  const category = record.category;
  if (typeof category === "string") return category.trim();

  const categoryRecord = asRecord(category);
  return text(categoryRecord.name);
}

function normalizePublicCategory(raw: unknown): PublicCategory | null {
  const record = asRecord(raw);
  const id = normalizeId(record._id ?? record.id);
  const name = text(record.name);
  if (!id || !name) return null;

  return {
    _id: id,
    name,
    description: text(record.description),
    image: nullableText(record.image) ?? nullableText(record.imageUrl),
    listingCount: Math.max(
      0,
      Math.round(numberValue(record.listingCount ?? record.listingsCount)),
    ),
  };
}

function normalizePublicListing(
  raw: unknown,
  fallbackId = "",
): PublicListing {
  const record = asRecord(raw);

  return {
    _id: normalizeId(record._id ?? record.id) || fallbackId,
    title: text(record.title) || "Untitled listing",
    description: text(record.description),
    images: normalizeImages(record.images, record.image),
    price: numberValue(record.price),
    condition: text(record.condition),
    location: text(record.location),
    categoryName: normalizeCategoryName(record),
    views: Math.max(0, Math.round(numberValue(record.views))),
    createdAt: text(record.createdAt),
  };
}

export async function getPublicCategories(): Promise<PublicCategory[]> {
  if (categoriesCache && categoriesCache.expiresAt > Date.now()) {
    return categoriesCache.data;
  }

  if (!categoriesRequest) {
    categoriesRequest = apiGet<unknown>("/categories")
      .then((raw) => {
        const record = asRecord(raw);
        const items = Array.isArray(raw)
          ? raw
          : Array.isArray(record.data)
            ? record.data
            : Array.isArray(record.categories)
              ? record.categories
              : [];

        const categories = items
          .map(normalizePublicCategory)
          .filter((category): category is PublicCategory => category !== null);

        categoriesCache = {
          data: categories,
          expiresAt: Date.now() + CATEGORIES_CACHE_TTL_MS,
        };

        return categories;
      })
      .finally(() => {
        categoriesRequest = null;
      });
  }

  return categoriesRequest;
}

export async function getPublicCategory(
  categoryId: string,
): Promise<PublicCategory | null> {
  const id = categoryId.trim();
  if (!id) return null;

  const categories = await getPublicCategories();
  return categories.find((category) => category._id === id) ?? null;
}

function appendParam(
  params: URLSearchParams,
  key: string,
  value: string | number | undefined | null,
) {
  if (value === undefined || value === null) return;
  const textValue = String(value).trim();
  if (textValue) params.set(key, textValue);
}

export async function getPublicListings(
  query: PublicListingsQuery = {},
): Promise<PublicListingsResult> {
  const limit = Math.max(
    1,
    Math.min(
      48,
      Math.round(numberValue(query.limit, LISTING_PAGE_SIZE)) ||
        LISTING_PAGE_SIZE,
    ),
  );
  const page = Math.max(1, Math.round(numberValue(query.page, 1)) || 1);

  const params = new URLSearchParams();
  appendParam(params, "search", query.search);
  appendParam(params, "category", query.category);
  appendParam(params, "minPrice", query.minPrice);
  appendParam(params, "maxPrice", query.maxPrice);
  appendParam(params, "condition", query.condition);
  appendParam(params, "location", query.location);
  appendParam(params, "sort", query.sort);
  params.set("page", String(page));
  params.set("limit", String(limit));

  const raw = await apiGet<unknown>(`/listings?${params.toString()}`, {
    rawEnvelope: true,
  });
  const record = asRecord(raw);
  const rawItems = Array.isArray(record.data)
    ? record.data
    : Array.isArray(record.listings)
      ? record.listings
      : Array.isArray(raw)
        ? raw
        : [];

  const listings = rawItems.map((item, index) =>
    normalizePublicListing(item, `listing-${page}-${index}`),
  );

  const rawPagination = asRecord(record.pagination);
  const total = Math.max(
    0,
    Math.round(numberValue(rawPagination.total, listings.length)),
  );
  const serverTotalPages = Math.max(
    0,
    Math.round(numberValue(rawPagination.totalPages, 0)),
  );
  const computedTotalPages = Math.max(1, Math.ceil(total / limit));
  const totalPages = Math.max(
    1,
    serverTotalPages > 0 ? serverTotalPages : computedTotalPages,
  );
  const serverPage = Math.max(
    1,
    Math.round(numberValue(rawPagination.page, page) || page),
  );
  const serverLimit = Math.max(
    1,
    Math.round(numberValue(rawPagination.limit, limit) || limit),
  );

  return {
    listings,
    pagination: {
      page: serverPage,
      limit: serverLimit,
      total,
      totalPages,
    },
  };
}

export type PublicTestimonial = {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewerName: string;
  reviewerImage: string | null;
  listingTitle: string | null;
};

export async function getPublicTestimonials(
  limit = 6,
): Promise<PublicTestimonial[]> {
  const safeLimit = Math.max(1, Math.min(24, Math.round(limit) || 6));
  const raw = await apiGet<unknown>(
    `/reviews/testimonials?limit=${encodeURIComponent(safeLimit)}`,
  );
  const record = asRecord(raw);
  const items = Array.isArray(raw)
    ? raw
    : Array.isArray(record.data)
      ? record.data
      : Array.isArray(record.testimonials)
        ? record.testimonials
        : [];
  const testimonials: PublicTestimonial[] = [];

  items.forEach((item, index) => {
    const entry = asRecord(item);
    const reviewerName = text(entry.reviewerName);
    const comment = text(entry.comment);
    if (!reviewerName || !comment) return;

    testimonials.push({
      _id: normalizeId(entry._id ?? entry.id) || `testimonial-${index}`,
      rating: Math.max(0, Math.min(5, numberValue(entry.rating))),
      comment,
      createdAt: text(entry.createdAt),
      reviewerName,
      reviewerImage: nullableText(entry.reviewerImage),
      listingTitle: nullableText(entry.listingTitle),
    });
  });

  return testimonials;
}

export async function getFeaturedListings(limit = 8): Promise<Listing[]> {
  const listings = await apiGet<Listing[]>(
    `/listings/featured?limit=${encodeURIComponent(limit)}`,
  );

  return Array.isArray(listings) ? listings : [];
}

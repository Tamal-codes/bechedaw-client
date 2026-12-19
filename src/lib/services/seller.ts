"use client";

import { apiFetch, ApiError } from "@/lib/api";
import type { ListingCondition } from "@/types/listing";

export type SellerListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "active";

export type SellerListingCondition = ListingCondition;

export type SellerListing = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: SellerListingCondition;
  location: string;
  categoryId: string;
  categoryName: string;
  status: SellerListingStatus;
  rejectionReason?: string;
  views: number;
  createdAt: string;
};

export type SellerListingInput = {
  title: string;
  description: string;
  price: number;
  condition: SellerListingCondition;
  location: string;
  categoryId: string;
  images: string[];
};

export type SellerListingQuery = {
  page?: number;
  limit?: number;
  status?: SellerListingStatus | "all";
  search?: string;
};

export type SellerListingsPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PaginatedSellerListings = {
  data: SellerListing[];
  pagination: SellerListingsPagination;
};

export type SellerCategoryOption = {
  _id: string;
  name: string;
};

type RawEnvelope<T> = {
  success?: boolean;
  data?: T;
  message?: string;
  pagination?: unknown;
};

const LISTING_STATUSES: SellerListingStatus[] = [
  "pending",
  "approved",
  "rejected",
  "sold",
  "active",
];

const LISTING_CONDITIONS: SellerListingCondition[] = [
  "new",
  "like-new",
  "used",
  "refurbished",
];

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function toText(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return fallback;
}

function toNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeId(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);

  const record = asRecord(value);
  if (typeof record.$oid === "string") return record.$oid;
  if (typeof record._id === "string") return record._id;
  return "";
}

function normalizeCondition(value: unknown): SellerListingCondition {
  const raw = toText(value).trim().toLowerCase();
  return LISTING_CONDITIONS.includes(raw as SellerListingCondition)
    ? (raw as SellerListingCondition)
    : "used";
}

function normalizeStatus(value: unknown): SellerListingStatus {
  const raw = toText(value).trim().toLowerCase();
  return LISTING_STATUSES.includes(raw as SellerListingStatus)
    ? (raw as SellerListingStatus)
    : "pending";
}

function normalizeListing(value: unknown): SellerListing {
  const record = asRecord(value);
  const rawImages = Array.isArray(record.images) ? record.images : [];
  const images = rawImages.filter(
    (image): image is string => typeof image === "string" && image.trim() !== "",
  );
  const rejectionReason = toText(record.rejectionReason).trim();
  const category = asRecord(record.category);

  return {
    _id: normalizeId(record._id ?? record.id),
    title: toText(record.title),
    description: toText(record.description),
    images,
    price: toNumber(record.price),
    condition: normalizeCondition(record.condition),
    location: toText(record.location),
    categoryId: normalizeId(record.categoryId ?? record.category),
    categoryName:
      toText(record.categoryName).trim() || toText(category.name).trim(),
    status: normalizeStatus(record.status),
    rejectionReason: rejectionReason || undefined,
    views: Math.max(0, Math.floor(toNumber(record.views))),
    createdAt: toText(record.createdAt),
  };
}

function normalizePagination(
  value: unknown,
  fallbackPage: number,
  fallbackLimit: number,
  itemCount: number,
): SellerListingsPagination {
  const record = asRecord(value);
  const parsedLimit = toNumber(record.limit, NaN);
  const limit =
    Number.isFinite(parsedLimit) && parsedLimit >= 1
      ? Math.floor(parsedLimit)
      : fallbackLimit;
  const parsedTotal = toNumber(record.total, NaN);
  const total =
    Number.isFinite(parsedTotal) && parsedTotal >= 0
      ? Math.floor(parsedTotal)
      : itemCount;
  const parsedTotalPages = toNumber(record.totalPages, NaN);
  const totalPages =
    Number.isFinite(parsedTotalPages) && parsedTotalPages >= 0
      ? Math.floor(parsedTotalPages)
      : Math.ceil(total / limit);
  const parsedPage = toNumber(record.page, NaN);
  const page =
    Number.isFinite(parsedPage) && parsedPage >= 1
      ? Math.floor(parsedPage)
      : fallbackPage;

  return { page, limit, total, totalPages };
}

function normalizeCategory(value: unknown): SellerCategoryOption | null {
  const record = asRecord(value);
  const _id = normalizeId(record._id ?? record.id);
  const name = toText(record.name).trim();
  if (!_id || !name) return null;
  return { _id, name };
}

function toListingPayload(input: SellerListingInput): SellerListingInput {
  return {
    title: input.title.trim(),
    description: input.description.trim(),
    price: Number(input.price),
    condition: input.condition,
    location: input.location.trim(),
    categoryId: input.categoryId,
    images: input.images.map((image) => image.trim()).filter(Boolean),
  };
}

function toPartialListingPayload(
  input: Partial<SellerListingInput>,
): Record<string, unknown> {
  const body: Record<string, unknown> = {};

  if (input.title !== undefined) body.title = input.title.trim();
  if (input.description !== undefined) {
    body.description = input.description.trim();
  }
  if (input.price !== undefined) body.price = Number(input.price);
  if (input.condition !== undefined) body.condition = input.condition;
  if (input.location !== undefined) body.location = input.location.trim();
  if (input.categoryId !== undefined) body.categoryId = input.categoryId;
  if (input.images !== undefined) {
    body.images = input.images
      .map((image) => image.trim())
      .filter(Boolean);
  }

  return body;
}

export async function getSellerListings(
  query: SellerListingQuery = {},
): Promise<PaginatedSellerListings> {
  const fallbackPage = Math.max(1, Math.floor(query.page ?? 1));
  const fallbackLimit = Math.max(1, Math.floor(query.limit ?? 10));

  const params = new URLSearchParams();
  params.set("page", String(fallbackPage));
  params.set("limit", String(fallbackLimit));

  const status = query.status?.trim();
  if (status && status !== "all") params.set("status", status);

  const search = query.search?.trim();
  if (search) params.set("search", search);

  const payload = await apiFetch<RawEnvelope<unknown>>(
    `/listings/mine?${params.toString()}`,
    { method: "GET", rawEnvelope: true },
  );

  const rawItems = Array.isArray(payload?.data) ? payload.data : [];
  const data = rawItems.map(normalizeListing);

  return {
    data,
    pagination: normalizePagination(
      payload?.pagination,
      fallbackPage,
      fallbackLimit,
      data.length,
    ),
  };
}

export async function getSellerListing(id: string): Promise<SellerListing> {
  const raw = await apiFetch<unknown>(
    `/listings/mine/${encodeURIComponent(id)}`,
  );

  if (!raw || typeof raw !== "object") {
    throw new ApiError(
      "We couldn't find that listing. It may have been removed.",
      404,
      { code: "LISTING_NOT_FOUND" },
    );
  }

  return normalizeListing(raw);
}

export async function createSellerListing(
  input: SellerListingInput,
): Promise<SellerListing> {
  const raw = await apiFetch<unknown>("/listings", {
    method: "POST",
    body: toListingPayload(input),
  });

  return normalizeListing(raw);
}

export async function updateSellerListing(
  id: string,
  input: Partial<SellerListingInput>,
): Promise<SellerListing> {
  const raw = await apiFetch<unknown>(
    `/listings/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: toPartialListingPayload(input),
    },
  );

  return normalizeListing(raw);
}

export async function deleteSellerListing(id: string): Promise<string> {
  const payload = await apiFetch<RawEnvelope<null>>(
    `/listings/${encodeURIComponent(id)}`,
    { method: "DELETE", rawEnvelope: true },
  );

  const message = typeof payload?.message === "string" ? payload.message.trim() : "";
  return message || "Listing deleted";
}

export async function getCategories(): Promise<SellerCategoryOption[]> {
  const raw = await apiFetch<unknown>("/categories");
  const record = asRecord(raw);
  const items = Array.isArray(raw)
    ? raw
    : Array.isArray(record.categories)
      ? record.categories
      : Array.isArray(record.data)
        ? record.data
        : [];

  return items
    .map(normalizeCategory)
    .filter((category): category is SellerCategoryOption => Boolean(category));
}

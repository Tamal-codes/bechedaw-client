"use client";

import { apiFetch, apiGet, ApiError } from "@/lib/api";

export type ShippingAddressInput = {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  notes?: string;
};

export type CheckoutRequest = {
  listingId: string;
  shippingAddress: ShippingAddressInput;
};

export type CheckoutSession = {
  paymentUrl: string;
  orderId: string;
  transactionId: string;
};

export type PublicListing = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: string | null;
  location: string | null;
  categoryName: string | null;
  sellerId: string | null;
  sellerName: string | null;
  sellerBusinessName: string | null;
  views: number;
  isFeatured: boolean;
  createdAt: string | null;
  status: string | null;
};

export type CheckoutProfile = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  image: string | null;
  role: string | null;
};

export type OrderPayment = {
  transactionId: string;
  method: string;
  status: string;
  amount: number;
  createdAt: string | null;
};

export type OrderTimelineEntry = {
  status: string;
  at: string | null;
  note: string | null;
};

export type OrderShippingAddress = {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
};

export type OrderDetail = {
  _id: string;
  amount: number;
  status: string;
  paymentStatus: string;
  shippingAddress: OrderShippingAddress | null;
  timeline: OrderTimelineEntry[];
  createdAt: string | null;
  updatedAt: string | null;
  listing: {
    _id: string;
    title: string;
    images: string[];
    condition: string | null;
    location: string | null;
  } | null;
  listingId: string | null;
  seller: {
    name: string;
    businessName: string;
    image: string | null;
    phone: string;
  } | null;
  buyer: { name: string; email: string; phone: string } | null;
  payments: OrderPayment[];
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function text(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return fallback;
}

function nullableText(value: unknown): string | null {
  const result = text(value).trim();
  return result ? result : null;
}

function numberValue(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function normalizeId(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);

  const record = asRecord(value);
  if (typeof record.$oid === "string") return record.$oid.trim();
  if (typeof record._id === "string") return record._id.trim();
  if (record._id && typeof record._id === "object") {
    return normalizeId(record._id);
  }
  return "";
}

function normalizeImages(value: unknown, fallbackImage?: unknown): string[] {
  const list = Array.isArray(value) ? value : [];
  const images = list
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);

  if (images.length > 0) return images;

  const single = text(fallbackImage).trim();
  return single ? [single] : [];
}

export function normalizePublicListing(
  raw: unknown,
  fallbackId = "",
): PublicListing {
  const record = asRecord(raw);
  const seller = asRecord(record.seller);

  return {
    _id: normalizeId(record._id ?? record.id) || fallbackId,
    title: text(record.title).trim() || "Untitled listing",
    description: text(record.description),
    images: normalizeImages(record.images, record.image),
    price: numberValue(record.price),
    condition: nullableText(record.condition),
    location: nullableText(record.location),
    categoryName:
      nullableText(record.categoryName) || nullableText(record.category),
    sellerId:
      normalizeId(record.sellerId ?? seller._id ?? seller.id) || null,
    sellerName:
      nullableText(record.sellerName) || nullableText(seller.name),
    sellerBusinessName:
      nullableText(record.sellerBusinessName) ||
      nullableText(seller.businessName),
    views: numberValue(record.views),
    isFeatured: record.isFeatured === true,
    createdAt: nullableText(record.createdAt),
    status: nullableText(record.status),
  };
}

export function normalizeCheckoutProfile(raw: unknown): CheckoutProfile {
  const record = asRecord(raw);

  return {
    _id: normalizeId(record._id ?? record.id),
    name: text(record.name).trim(),
    email: text(record.email).trim(),
    phone: text(record.phone).trim(),
    address: text(record.address).trim(),
    image: nullableText(record.image),
    role: nullableText(record.role),
  };
}

function normalizePayment(raw: unknown): OrderPayment {
  const record = asRecord(raw);

  return {
    transactionId: text(record.transactionId).trim(),
    method: text(record.method).trim(),
    status: text(record.status, "pending").trim().toLowerCase(),
    amount: numberValue(record.amount),
    createdAt: nullableText(record.createdAt),
  };
}

function normalizeTimeline(value: unknown): OrderTimelineEntry[] {
  if (!Array.isArray(value)) return [];

  return value.map((item) => {
    const record = asRecord(item);
    return {
      status: text(record.status).trim().toLowerCase(),
      at: nullableText(record.at ?? record.timestamp),
      note: nullableText(record.note ?? record.description),
    };
  });
}

function normalizeShippingAddress(value: unknown): OrderShippingAddress | null {
  if (typeof value === "string") {
    const address = value.trim();
    if (!address) return null;
    return { fullName: "", phone: "", address, city: "", notes: "" };
  }

  const record = asRecord(value);
  if (Object.keys(record).length === 0) return null;

  return {
    fullName: text(record.fullName).trim(),
    phone: text(record.phone).trim(),
    address: text(record.address).trim(),
    city: text(record.city).trim(),
    notes: text(record.notes).trim(),
  };
}

export function normalizeOrderDetail(
  raw: unknown,
  fallbackId = "",
): OrderDetail {
  const record = asRecord(raw);
  const rawListing = asRecord(record.listing);
  const rawSeller = asRecord(record.seller);
  const rawBuyer = asRecord(record.buyer);
  const payments = Array.isArray(record.payments)
    ? record.payments.map(normalizePayment)
    : [];
  const listingId =
    normalizeId(rawListing._id ?? rawListing.id ?? record.listingId) || null;

  const hasListing =
    Object.keys(rawListing).length > 0 || Boolean(listingId);

  return {
    _id: normalizeId(record._id ?? record.id) || fallbackId,
    amount: numberValue(record.amount),
    status: text(record.status ?? record.orderStatus, "pending")
      .trim()
      .toLowerCase(),
    paymentStatus: text(record.paymentStatus, "unpaid")
      .trim()
      .toLowerCase(),
    shippingAddress: normalizeShippingAddress(record.shippingAddress),
    timeline: normalizeTimeline(record.timeline),
    createdAt: nullableText(record.createdAt),
    updatedAt: nullableText(record.updatedAt),
    listing: hasListing
      ? {
          _id: listingId || "",
          title: text(rawListing.title).trim() || "Your item",
          images: normalizeImages(rawListing.images, rawListing.image),
          condition: nullableText(rawListing.condition),
          location: nullableText(rawListing.location),
        }
      : null,
    listingId,
    seller:
      Object.keys(rawSeller).length > 0
        ? {
            name: text(rawSeller.name).trim(),
            businessName: text(rawSeller.businessName).trim(),
            image: nullableText(rawSeller.image),
            phone: text(rawSeller.phone).trim(),
          }
        : null,
    buyer:
      Object.keys(rawBuyer).length > 0
        ? {
            name: text(rawBuyer.name).trim(),
            email: text(rawBuyer.email).trim(),
            phone: text(rawBuyer.phone).trim(),
          }
        : null,
    payments,
  };
}

export function isOrderPaid(order: OrderDetail): boolean {
  return order.paymentStatus === "paid";
}

/**
 * True while the order is still waiting for the payment provider to confirm.
 * Terminal failure states (failed, refunded, cancelled) are not polled.
 */
export function orderNeedsConfirmation(order: OrderDetail): boolean {
  return !["paid", "failed", "refunded", "cancelled"].includes(
    order.paymentStatus,
  );
}

export async function getPublicListing(
  listingId: string,
): Promise<PublicListing> {
  const raw = await apiGet<unknown>(
    `/listings/${encodeURIComponent(listingId)}`,
  );

  if (!raw || typeof raw !== "object") {
    throw new ApiError(
      "We couldn't load this listing right now. Please try again.",
      500,
    );
  }

  return normalizePublicListing(raw, listingId);
}

export async function searchPublicListings(
  search: string,
): Promise<PublicListing[]> {
  const params = new URLSearchParams({ limit: "24" });
  const query = search.trim();
  if (query) params.set("search", query);

  const raw = await apiGet<unknown>(`/listings?${params.toString()}`);
  if (!Array.isArray(raw)) return [];

  return raw.map((item, index) =>
    normalizePublicListing(item, `listing-${index}`),
  );
}

export async function getCheckoutProfile(): Promise<CheckoutProfile> {
  const raw = await apiFetch<unknown>("/users/me");

  if (!raw || typeof raw !== "object") {
    throw new ApiError(
      "We couldn't load your profile details right now.",
      500,
    );
  }

  return normalizeCheckoutProfile(raw);
}

/**
 * Starts a Stripe checkout session. Only the listing id and shipping address
 * are sent — the price is always resolved by the server from the listing.
 */
export async function startCheckout(
  input: CheckoutRequest,
): Promise<CheckoutSession> {
  const shippingAddress: ShippingAddressInput = {
    fullName: input.shippingAddress.fullName.trim(),
    phone: input.shippingAddress.phone.trim(),
    address: input.shippingAddress.address.trim(),
    city: input.shippingAddress.city.trim(),
  };
  const notes = input.shippingAddress.notes?.trim();
  if (notes) shippingAddress.notes = notes;

  const raw = await apiFetch<unknown>("/payments/checkout", {
    method: "POST",
    body: {
      listingId: input.listingId,
      shippingAddress,
    },
  });

  const record = asRecord(raw);
  const paymentUrl = text(record.paymentUrl).trim();

  if (!paymentUrl) {
    throw new ApiError(
      "We couldn't start a secure payment session. Please try again.",
      502,
    );
  }

  return {
    paymentUrl,
    orderId: normalizeId(record.orderId),
    transactionId: text(record.transactionId).trim(),
  };
}

export async function getOrderDetail(orderId: string): Promise<OrderDetail> {
  const raw = await apiFetch<unknown>(
    `/orders/${encodeURIComponent(orderId)}`,
  );

  if (!raw || typeof raw !== "object") {
    throw new ApiError(
      "We couldn't load this order right now. Please try again.",
      500,
    );
  }

  return normalizeOrderDetail(raw, orderId);
}

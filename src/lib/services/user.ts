"use client";

import { apiFetch, ApiError } from "@/lib/api";
import type {
  ListingSummary,
  Order,
  OrderPayment,
  OrderParty,
  OrderShippingAddress,
  OrderStatus,
  OrderTimelineEvent,
  PaginatedOrders,
  PaginationMeta,
  PaymentStatus,
  SellerApplication,
  SellerApplicationInput,
  SubmitReviewInput,
  UpdateProfileInput,
  UserDashboardStats,
  UserProfile,
  UserReview,
  WishlistItem,
} from "@/lib/types/user";
import type { ServiceResult } from "@/lib/services/result";

function normalizeReview(
  raw: unknown,
  index: number,
  fallback?: { orderId?: string; rating?: number; comment?: string },
): UserReview {
  const record = asRecord(raw);
  const nestedListing = asRecord(record.listing);
  const sellerRecord = asRecord(record.seller);
  const rawRating = Number(record.rating ?? fallback?.rating);
  const rating = Number.isFinite(rawRating)
    ? Math.max(1, Math.min(5, Math.round(rawRating) || 1))
    : 1;
  const images = normalizeImages(
    nestedListing.images,
    record.listingImage ?? nestedListing.image ?? nestedListing.thumbnail,
  );
  const sellerName =
    toText(
      record.sellerName ??
        sellerRecord.businessName ??
        sellerRecord.name ??
        nestedListing.sellerName,
    ).trim() || undefined;
  const orderId =
    normalizeId(record.orderId ?? record.order) || fallback?.orderId;

  return {
    id: normalizeId(record._id ?? record.id) || `review_${index}`,
    orderId: orderId || undefined,
    listing: {
      id:
        normalizeId(nestedListing._id ?? nestedListing.id ?? record.listingId) ||
        `listing_${index}`,
      title:
        toText(
          nestedListing.title ?? record.listingTitle ?? record.title,
          "Listing",
        ).trim() || "Listing",
      price: toNumber(nestedListing.price ?? record.price),
      image: images[0] ?? "",
      category:
        toText(nestedListing.category ?? record.listingCategory).trim() ||
        undefined,
      condition: toText(nestedListing.condition).trim() || undefined,
      location: toText(nestedListing.location).trim() || undefined,
      sellerName,
    },
    sellerName,
    rating,
    comment: toText(record.comment ?? fallback?.comment),
    createdAt: toText(record.createdAt) || new Date(0).toISOString(),
  };
}

function parseReviewsPayload(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  const record = asRecord(payload);
  if (Array.isArray(record.data)) return record.data;
  if (Array.isArray(record.reviews)) return record.reviews;
  return [];
}

function buildPagination(
  meta: Partial<PaginationMeta> | undefined,
  fallbackPage: number,
  fallbackLimit: number,
  fallbackTotal: number,
): PaginationMeta {
  const limit = Math.max(1, Number(meta?.limit) || fallbackLimit);
  const total = Math.max(0, Number(meta?.total ?? fallbackTotal) || 0);
  const totalPages = Math.max(
    1,
    Number(meta?.totalPages) || Math.ceil(total / limit) || 1,
  );
  const page = Math.min(Math.max(1, Number(meta?.page) || fallbackPage), totalPages);

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: meta?.hasNextPage ?? page < totalPages,
    hasPrevPage: meta?.hasPrevPage ?? page > 1,
  };
}

export type MyOrdersQuery = {
  page?: number;
  limit?: number;
  status?: OrderStatus | "all";
  paymentStatus?: PaymentStatus | "all";
};

export type SellerSalesQuery = {
  page?: number;
  limit?: number;
  status?: OrderStatus | "all";
};

type OrdersEnvelope = {
  success?: boolean;
  data?: unknown;
  pagination?: unknown;
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function toText(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return fallback;
}

function toNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function normalizeId(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);

  const record = asRecord(value);
  if (typeof record.$oid === "string") return record.$oid.trim();
  if (typeof record._id === "string") return record._id.trim();
  return "";
}

function normalizeImages(value: unknown, fallback?: unknown): string[] {
  const list = Array.isArray(value) ? value : [];
  const images = list
    .map((image) => {
      if (typeof image === "string") return image.trim();
      const record = asRecord(image);
      return toText(record.url ?? record.secure_url ?? record.src).trim();
    })
    .filter(Boolean);

  if (images.length > 0) return images;

  const single = toText(fallback).trim();
  return single ? [single] : [];
}

function normalizeOrderStatus(
  value: unknown,
  fallback: OrderStatus = "pending",
): OrderStatus {
  const status = toText(value).trim().toLowerCase();
  if (status === "processing") return "confirmed";
  if (status === "canceled") return "cancelled";
  if (
    status === "pending" ||
    status === "confirmed" ||
    status === "shipped" ||
    status === "delivered" ||
    status === "cancelled" ||
    status === "refunded"
  ) {
    return status;
  }
  return fallback;
}

function normalizePaymentStatus(
  value: unknown,
  fallback: PaymentStatus = "unpaid",
): PaymentStatus {
  const status = toText(value).trim().toLowerCase();
  if (
    status === "unpaid" ||
    status === "pending" ||
    status === "paid" ||
    status === "failed" ||
    status === "refunded"
  ) {
    return status;
  }
  if (status === "completed" || status === "success") return "paid";
  if (status === "cancelled" || status === "canceled") return "failed";
  return fallback;
}

function normalizeTimeline(value: unknown): OrderTimelineEvent[] {
  if (!Array.isArray(value)) return [];

  return value.map((entry) => {
    const record = asRecord(entry);
    const at = record.at ?? record.timestamp;
    const note = record.note ?? record.description;

    return {
      status: normalizeOrderStatus(record.status, "pending"),
      label: toText(record.label).trim() || undefined,
      description: toText(note).trim() || undefined,
      timestamp:
        typeof at === "string" || at === null ? at : undefined,
    };
  });
}

function normalizePayment(value: unknown): OrderPayment {
  const record = asRecord(value);

  return {
    transactionId: toText(record.transactionId).trim(),
    method: toText(record.method).trim(),
    status: toText(record.status, "pending").trim().toLowerCase(),
    amount: toNumber(record.amount),
    createdAt:
      typeof record.createdAt === "string" || record.createdAt === null
        ? record.createdAt
        : undefined,
  };
}

function normalizeShippingAddress(
  value: unknown,
): OrderShippingAddress | undefined {
  if (typeof value === "string") {
    const address = value.trim();
    if (!address) return undefined;
    return { fullName: "", phone: "", address, city: "", notes: "" };
  }

  const record = asRecord(value);
  if (Object.keys(record).length === 0) return undefined;

  const address = {
    fullName: toText(record.fullName).trim(),
    phone: toText(record.phone).trim(),
    address: toText(record.address).trim(),
    city: toText(record.city).trim(),
    notes: toText(record.notes).trim(),
  };

  return Object.values(address).some(Boolean) ? address : undefined;
}

function normalizeParty(
  raw: unknown,
  fallback?: {
    id?: unknown;
    name?: unknown;
    email?: unknown;
    phone?: unknown;
    businessName?: unknown;
    image?: unknown;
  },
): OrderParty | undefined {
  const record = asRecord(raw);
  const id = normalizeId(record._id ?? record.id ?? fallback?.id);
  const name = toText(record.name ?? fallback?.name).trim();
  const email = toText(record.email ?? fallback?.email).trim();
  const phone = toText(record.phone ?? fallback?.phone).trim();
  const businessName = toText(
    record.businessName ?? record.storeName ?? fallback?.businessName,
  ).trim();
  const avatarValue =
    typeof record.image === "string"
      ? record.image
      : typeof record.avatar === "string"
        ? record.avatar
        : typeof fallback?.image === "string"
          ? fallback.image
          : null;

  if (!id && !name && !email && !phone && !businessName && !avatarValue) {
    return undefined;
  }

  return {
    id: id || undefined,
    name,
    email: email || undefined,
    phone: phone || undefined,
    businessName: businessName || undefined,
    avatar: avatarValue,
  };
}

function normalizeListingSummary(record: Record<string, unknown>): ListingSummary {
  const rawListing = asRecord(record.listing);
  const images = normalizeImages(
    rawListing.images,
    rawListing.image ??
      rawListing.thumbnail ??
      record.listingImage ??
      record.image,
  );
  const image =
    images[0] ??
    toText(rawListing.image ?? rawListing.thumbnail ?? record.listingImage).trim();
  const title =
    toText(
      rawListing.title ?? rawListing.name ?? record.listingTitle ?? record.title,
      "Listing",
    ).trim() || "Listing";
  const price = toNumber(
    rawListing.price,
    toNumber(record.unitPrice ?? record.amount),
  );

  return {
    id: normalizeId(rawListing._id ?? rawListing.id ?? record.listingId),
    title,
    price,
    image,
    category:
      toText(
        rawListing.category ?? record.listingCategory ?? record.categoryName,
      ).trim() || undefined,
    condition:
      toText(
        rawListing.condition ??
          record.listingCondition ??
          record.condition,
      ).trim() || undefined,
    location:
      toText(
        rawListing.location ?? record.listingLocation ?? record.location,
      ).trim() || undefined,
    sellerName:
      toText(rawListing.sellerName ?? record.sellerName).trim() || undefined,
  };
}

/**
 * Maps the backend order document (detail or flat list item) to the shape the
 * dashboard components consume.
 */
function normalizeOrder(
  raw: unknown,
  fallbackId = "",
  index = 0,
): Order {
  const record = asRecord(raw);
  const listing = normalizeListingSummary(record);
  const timeline = normalizeTimeline(record.timeline);
  const payments = Array.isArray(record.payments)
    ? record.payments.map(normalizePayment)
    : [];
  const shippingAddress = normalizeShippingAddress(record.shippingAddress);
  const seller = normalizeParty(record.seller, {
    id: record.sellerId,
    name: record.sellerName,
    businessName: record.sellerBusinessName,
    email: record.sellerEmail,
    phone: record.sellerPhone,
    image: record.sellerImage,
  });
  const buyer = normalizeParty(record.buyer, {
    id: record.buyerId,
    name: record.buyerName,
    email: record.buyerEmail,
    phone: record.buyerPhone,
    image: record.buyerImage,
  });

  const amount = toNumber(record.amount ?? record.total, listing.price);
  const quantity = Math.max(
    1,
    Math.floor(toNumber(record.quantity, 1)) || 1,
  );
  const unitPrice = toNumber(record.unitPrice, listing.price || amount);
  const subtotal = toNumber(record.subtotal, unitPrice * quantity);
  const firstPayment = payments[0];
  const deliveredEvent = timeline.find(
    (event) => event.status === "delivered",
  );
  const deliveredAtRaw = record.deliveredAt;
  const deliveredAt =
    typeof deliveredAtRaw === "string" && deliveredAtRaw.trim()
      ? deliveredAtRaw
      : deliveredEvent?.timestamp ?? null;
  const deliveryAddress = shippingAddress
    ? [
        shippingAddress.fullName,
        shippingAddress.phone,
        shippingAddress.address,
        shippingAddress.city,
        shippingAddress.notes,
      ]
        .map((part) => part.trim())
        .filter(Boolean)
        .join(", ")
    : toText(record.deliveryAddress).trim();

  const orderNumber = toText(record.orderNumber).trim();

  return {
    id:
      normalizeId(record._id ?? record.id) ||
      fallbackId ||
      `order_${index}`,
    orderNumber: orderNumber || undefined,
    listing,
    quantity,
    unitPrice,
    subtotal,
    shippingFee: toNumber(record.shippingFee),
    discount: toNumber(record.discount),
    amount,
    paymentStatus: normalizePaymentStatus(record.paymentStatus),
    paymentMethod:
      toText(record.paymentMethod ?? firstPayment?.method).trim() || undefined,
    orderStatus: normalizeOrderStatus(record.status ?? record.orderStatus),
    createdAt: toText(record.createdAt),
    updatedAt: toText(record.updatedAt).trim() || undefined,
    deliveredAt,
    seller,
    buyer,
    deliveryAddress: deliveryAddress || undefined,
    shippingAddress,
    timeline: timeline.length > 0 ? timeline : undefined,
    payments,
    isReviewed: record.isReviewed === true || Boolean(record.review),
  };
}

function parseOrdersPayload(payload: unknown): {
  items: unknown[];
  pagination: Partial<PaginationMeta> | undefined;
} {
  if (Array.isArray(payload)) {
    return { items: payload, pagination: undefined };
  }

  const envelope = asRecord(payload);
  return {
    items: Array.isArray(envelope.data) ? envelope.data : [],
    pagination: envelope.pagination
      ? (asRecord(envelope.pagination) as Partial<PaginationMeta>)
      : undefined,
  };
}

function buildOrderQuery(
  page: number,
  limit: number,
  status?: OrderStatus | "all",
  paymentStatus?: PaymentStatus | "all",
): string {
  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("limit", String(limit));
  if (status && status !== "all") query.set("status", status);
  if (paymentStatus && paymentStatus !== "all") {
    query.set("paymentStatus", paymentStatus);
  }
  return query.toString();
}

function normalizeWishlistItem(raw: unknown, index: number): WishlistItem {
  const record = asRecord(raw);
  const category = asRecord(record.category);
  const images = normalizeImages(
    record.images,
    record.image ?? record.thumbnail,
  );
  const id = normalizeId(record._id ?? record.id) || `wishlist_${index}`;
  const categoryName =
    toText(record.categoryName ?? category.name).trim() || undefined;

  return {
    _id: normalizeId(record._id) || id,
    id,
    title: toText(record.title, "Untitled listing").trim() || "Untitled listing",
    description: toText(record.description).trim() || undefined,
    images,
    image: images[0] ?? "",
    price: toNumber(record.price),
    condition: toText(record.condition).trim() || undefined,
    location: toText(record.location).trim() || undefined,
    categoryName,
    category: categoryName,
    sellerName: toText(record.sellerName).trim() || undefined,
    views: toNumber(record.views),
    createdAt: toText(record.createdAt).trim() || undefined,
    savedAt:
      toText(record.savedAt ?? record.createdAt).trim() || undefined,
  };
}

export async function getUserStats(): Promise<
  ServiceResult<UserDashboardStats>
> {
  const raw = await apiFetch<unknown>("/stats/user");
  const record = asRecord(raw);
  const recentOrdersRaw = Array.isArray(record.recentOrders)
    ? record.recentOrders
    : [];
  const recentReviewsRaw = Array.isArray(record.recentReviews)
    ? record.recentReviews
    : [];
  const monthlyRaw = Array.isArray(record.monthlySpending)
    ? record.monthlySpending
    : [];

  return {
    data: {
      totalOrders: toNumber(record.totalOrders),
      totalSpent: toNumber(record.totalSpent),
      wishlistCount: toNumber(record.wishlistCount),
      recentOrders: recentOrdersRaw.map((item, index) =>
        normalizeOrder(item, "", index),
      ),
      recentReviews: recentReviewsRaw.map((item, index) =>
        normalizeReview(item, index),
      ),
      monthlySpending: monthlyRaw.map((entry) => {
        const item = asRecord(entry);
        return {
          month: toText(item.month ?? item.label),
          amount: toNumber(item.amount ?? item.value),
        };
      }),
    },
  };
}

export async function getMyOrders({
  page = 1,
  limit = 6,
  status = "all",
  paymentStatus = "all",
}: MyOrdersQuery = {}): Promise<ServiceResult<PaginatedOrders>> {
  const payload = await apiFetch<OrdersEnvelope | unknown[] | null>(
    `/orders/my?${buildOrderQuery(page, limit, status, paymentStatus)}`,
    { rawEnvelope: true },
  );
  const { items, pagination } = parseOrdersPayload(payload);
  const data = items.map((item, index) => normalizeOrder(item, "", index));

  return {
    data: {
      data,
      pagination: buildPagination(pagination, page, limit, data.length),
    },
  };
}

export async function getSellerSales({
  page = 1,
  limit = 8,
  status = "all",
}: SellerSalesQuery = {}): Promise<ServiceResult<PaginatedOrders>> {
  const payload = await apiFetch<OrdersEnvelope | unknown[] | null>(
    `/orders/sales?${buildOrderQuery(page, limit, status)}`,
    { rawEnvelope: true },
  );
  const { items, pagination } = parseOrdersPayload(payload);
  const data = items.map((item, index) => normalizeOrder(item, "", index));

  return {
    data: {
      data,
      pagination: buildPagination(pagination, page, limit, data.length),
    },
  };
}

export async function getOrderById(
  id: string,
): Promise<ServiceResult<Order>> {
  const raw = await apiFetch<unknown>(`/orders/${encodeURIComponent(id)}`);

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new ApiError(
      "We couldn't find that order. It may have been removed.",
      404,
      { code: "ORDER_NOT_FOUND" },
    );
  }

  return { data: normalizeOrder(raw, id) };
}

async function patchOrderAction(
  id: string,
  action: "deliver" | "cancel" | "ship",
): Promise<ServiceResult<Order | null>> {
  const raw = await apiFetch<unknown>(
    `/orders/${encodeURIComponent(id)}/${action}`,
    { method: "PATCH" },
  );
  const order =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? normalizeOrder(raw, id)
      : null;

  return { data: order };
}

export async function markOrderDelivered(
  id: string,
): Promise<ServiceResult<Order | null>> {
  return patchOrderAction(id, "deliver");
}

export async function cancelOrder(
  id: string,
): Promise<ServiceResult<Order | null>> {
  return patchOrderAction(id, "cancel");
}

export async function markOrderShipped(
  id: string,
): Promise<ServiceResult<Order | null>> {
  return patchOrderAction(id, "ship");
}

export async function getMyReviews(): Promise<
  ServiceResult<UserReview[]>
> {
  const payload = await apiFetch<unknown>("/reviews/my");
  const reviews = parseReviewsPayload(payload).map((item, index) =>
    normalizeReview(item, index),
  );

  return { data: reviews };
}

export async function submitReview(
  input: SubmitReviewInput,
): Promise<ServiceResult<UserReview>> {
  const payload = await apiFetch<unknown>("/reviews", {
    method: "POST",
    body: {
      orderId: input.orderId,
      rating: input.rating,
      comment: input.comment,
    },
  });
  const review = normalizeReview(payload, 0, {
    orderId: input.orderId,
    rating: input.rating,
    comment: input.comment,
  });

  return { data: review };
}

export async function getMyProfile(
  fallbackProfile?: Partial<UserProfile>,
): Promise<ServiceResult<UserProfile>> {
  const raw = await apiFetch<unknown>("/users/me");
  const record = asRecord(raw);
  const id = normalizeId(record._id ?? record.id);
  const rawImage = record.image;
  const image =
    typeof rawImage === "string" && rawImage.trim()
      ? rawImage.trim()
      : rawImage === null
        ? null
        : (fallbackProfile?.image ?? null);

  return {
    data: {
      ...(fallbackProfile ?? {}),
      id: id || fallbackProfile?.id,
      _id: id || undefined,
      name:
        toText(record.name).trim() ||
        fallbackProfile?.name?.trim() ||
        "",
      email:
        toText(record.email).trim() ||
        fallbackProfile?.email?.trim() ||
        "",
      image,
      role:
        toText(record.role).trim() ||
        fallbackProfile?.role,
      sellerStatus:
        typeof record.sellerStatus === "string" || record.sellerStatus === null
          ? (record.sellerStatus as string | null)
          : (fallbackProfile?.sellerStatus ?? null),
      phone: toText(record.phone).trim(),
      address: toText(record.address).trim(),
      businessName: toText(record.businessName).trim(),
      businessDescription: toText(record.businessDescription).trim(),
      createdAt: toText(record.createdAt).trim() || undefined,
    },
  };
}

export async function updateMyProfile(
  input: UpdateProfileInput,
): Promise<ServiceResult<void>> {
  const body: Record<string, unknown> = {
    name: input.name.trim(),
  };

  if (input.image !== undefined) {
    const trimmedImage = input.image.trim();
    if (!trimmedImage) {
      body.image = null;
    } else if (/^https:\/\//i.test(trimmedImage)) {
      body.image = trimmedImage;
    } else {
      throw new ApiError(
        "Profile photos must be uploaded and saved as an https URL.",
        400,
        { code: "INVALID_IMAGE_URL" },
      );
    }
  }

  if (input.phone !== undefined) body.phone = input.phone.trim();
  if (input.address !== undefined) body.address = input.address.trim();

  if (input.businessName !== undefined) {
    const businessName = input.businessName.trim();
    if (businessName) body.businessName = businessName;
  }
  if (input.businessDescription !== undefined) {
    body.businessDescription = input.businessDescription.trim();
  }

  await apiFetch<unknown>("/users/me", {
    method: "PATCH",
    body,
  });

  return { data: undefined };
}

export async function getMyApplication(): Promise<SellerApplication | null> {
  const raw = await apiFetch<SellerApplication | null>("/seller-applications/me");
  if (!raw) return null;

  return {
    _id: raw._id ?? "",
    businessName: raw.businessName ?? "",
    businessDescription: raw.businessDescription ?? "",
    nidOrDocument: raw.nidOrDocument ?? "",
    status: raw.status ?? "pending",
    rejectionReason: raw.rejectionReason,
    createdAt: raw.createdAt ?? new Date().toISOString(),
  };
}

export async function submitApplication(
  input: SellerApplicationInput,
): Promise<SellerApplication> {
  const raw = await apiFetch<SellerApplication | null>("/seller-applications", {
    method: "POST",
    body: input,
  });

  if (!raw) {
    return {
      _id: `app_${Date.now()}`,
      ...input,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
  }

  return {
    _id: raw._id ?? `app_${Date.now()}`,
    businessName: raw.businessName ?? input.businessName,
    businessDescription: raw.businessDescription ?? input.businessDescription,
    nidOrDocument: raw.nidOrDocument ?? input.nidOrDocument,
    status: raw.status ?? "pending",
    rejectionReason: raw.rejectionReason,
    createdAt: raw.createdAt ?? new Date().toISOString(),
  };
}

export async function getWishlist(): Promise<
  ServiceResult<WishlistItem[]>
> {
  const raw = await apiFetch<unknown>("/users/me/wishlist");
  const record = asRecord(raw);
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(record.data)
      ? record.data
      : Array.isArray(record.listings)
        ? record.listings
        : [];

  return {
    data: list.map((item, index) => normalizeWishlistItem(item, index)),
  };
}

export async function toggleWishlist(
  listingId: string,
): Promise<ServiceResult<{ wishlisted: boolean }>> {
  const raw = await apiFetch<unknown>(
    `/users/wishlist/${encodeURIComponent(listingId)}`,
    { method: "PATCH" },
  );
  const record = asRecord(raw);
  const nested = asRecord(record.data);
  const value = record.wishlisted ?? nested.wishlisted;

  return {
    data: {
      wishlisted: typeof value === "boolean" ? value : true,
    },
  };
}

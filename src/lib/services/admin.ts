"use client";

import { apiFetch, ApiError } from "@/lib/api";
import type { ServiceResult } from "@/lib/services/result";
import type {
  AdminApplicationTrend,
  AdminCategory,
  AdminCategoryInput,
  AdminCategoryUpdateInput,
  AdminListingCategory,
  AdminListingItem,
  AdminListingItemStatus,
  AdminListingItemsQuery,
  AdminMonthlyStat,
  AdminOrder,
  AdminOrderDetail,
  AdminOrdersQuery,
  AdminReview,
  AdminReviewsQuery,
  AdminRole,
  AdminSellerStatus,
  AdminStats,
  AdminTransaction,
  AdminTransactionStatus,
  AdminTransactionsQuery,
  AdminUser,
  AdminUserDetail,
  AdminUserOrder,
  AdminUsersQuery,
  PaginatedAdminListingItems,
  PaginatedAdminOrders,
  PaginatedAdminReviews,
  PaginatedAdminTransactions,
  PaginatedAdminUsers,
} from "@/lib/types/admin";
import type {
  ListingStatus,
  ListingSummary,
  OrderParty,
  OrderPayment,
  OrderShippingAddress,
  OrderStatus,
  OrderTimelineEvent,
  PaginationMeta,
  PaymentStatus,
} from "@/lib/types/user";

export type SellerRowStatus = "pending" | "approved" | "rejected";

export type SellerRowSource = "registration" | "application";

export type SellerRow = {
  userId: string;
  name: string;
  email: string;
  image: string | null;
  phone: string;
  isBanned: boolean;
  sellerStatus: SellerRowStatus;
  source: SellerRowSource;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string | null;
  applicationId: string | null;
  createdAt: string;
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function toText(value: unknown, fallback = ""): string {
  if (typeof value === "string" && value.trim()) return value;
  if (typeof value === "number") return String(value);
  return fallback;
}

function toNumber(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function toBoolean(value: unknown): boolean {
  return value === true || value === "true" || value === 1;
}

function extractList(raw: unknown, keys: string[]): unknown[] {
  if (Array.isArray(raw)) return raw;
  const record = asRecord(raw);
  const direct = findList(record, keys);
  if (direct) return direct;
  const nested = asRecord(record.data);
  if (Object.keys(nested).length > 0) {
    return findList(nested, keys) ?? [];
  }
  return [];
}

function findList(record: Record<string, unknown>, keys: string[]): unknown[] | null {
  for (const key of [...keys, "data", "items", "results"]) {
    if (Array.isArray(record[key])) return record[key] as unknown[];
  }
  return null;
}

function extractPaginated(
  raw: unknown,
  keys: string[],
  fallbackPage: number,
  fallbackLimit: number,
): { items: unknown[]; pagination: PaginationMeta } {
  if (Array.isArray(raw)) {
    return {
      items: raw,
      pagination: buildPagination(
        undefined,
        fallbackPage,
        fallbackLimit,
        raw.length,
      ),
    };
  }

  const record = asRecord(raw);
  const nested = asRecord(record.data);
  const directItems = findList(record, keys);
  const nestedItems = directItems ? null : findList(nested, keys);
  const items = directItems ?? nestedItems ?? [];
  const paginationMeta =
    record.pagination ??
    record.meta ??
    nested.pagination ??
    nested.meta;

  return {
    items,
    pagination: buildPagination(
      paginationMeta,
      fallbackPage,
      fallbackLimit,
      items.length,
    ),
  };
}

function buildPagination(
  meta: unknown,
  fallbackPage: number,
  fallbackLimit: number,
  fallbackTotal: number,
): PaginationMeta {
  const record = asRecord(meta);
  const limit = Math.max(1, toNumber(record.limit) || fallbackLimit);
  const total = Math.max(0, toNumber(record.total) || fallbackTotal);
  const totalPages = Math.max(
    1,
    toNumber(record.totalPages) || Math.ceil(total / limit) || 1,
  );
  const page = Math.min(
    Math.max(1, toNumber(record.page) || fallbackPage),
    totalPages,
  );

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage:
      typeof record.hasNextPage === "boolean"
        ? record.hasNextPage
        : page < totalPages,
    hasPrevPage:
      typeof record.hasPrevPage === "boolean"
        ? record.hasPrevPage
        : page > 1,
  };
}

const LISTING_STATUSES: ListingStatus[] = [
  "active",
  "pending",
  "sold",
  "rejected",
  "draft",
  "inactive",
];

function normalizeListingStatus(value: unknown): ListingStatus {
  const status = toText(value, "pending")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  if (status === "approved") return "active";
  if (status === "in_review") return "pending";
  if (status === "hidden") return "inactive";
  if (LISTING_STATUSES.includes(status as ListingStatus)) {
    return status as ListingStatus;
  }
  return "pending";
}

function normalizeSellerStatus(
  value: unknown,
  fallback: AdminSellerStatus = "pending",
): AdminSellerStatus {
  const status = toText(value).trim().toLowerCase();
  if (
    status === "pending" ||
    status === "approved" ||
    status === "rejected" ||
    status === "suspended"
  ) {
    return status;
  }
  if (status === "banned") return "suspended";
  return fallback;
}

function normalizeRole(value: unknown): AdminRole {
  const role = toText(value).trim().toLowerCase();
  if (role === "admin" || role === "seller" || role === "user") return role;
  if (role === "buyer") return "user";
  return "user";
}

function normalizeOrderStatus(value: unknown): OrderStatus {
  const status = toText(value, "pending").trim().toLowerCase();
  if (status === "processing") return "confirmed";
  if (
    status === "pending" ||
    status === "confirmed" ||
    status === "shipped" ||
    status === "delivered" ||
    status === "cancelled"
  ) {
    return status;
  }
  return "pending";
}

function normalizePaymentStatus(value: unknown): PaymentStatus {
  const status = toText(value, "pending").trim().toLowerCase();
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
  return "pending";
}

function normalizeTransactionStatus(value: unknown): AdminTransactionStatus {
  const status = toText(value, "pending").trim().toLowerCase();
  if (status === "pending" || status === "failed" || status === "refunded") {
    return status;
  }
  if (status === "paid" || status === "completed" || status === "success") {
    return "paid";
  }
  if (status === "cancelled" || status === "canceled") return "failed";
  return "pending";
}

function normalizeParty(raw: unknown, fallbackName = "Unknown"): OrderParty {
  const value = asRecord(raw);
  const id = toText(value.id ?? value._id);
  return {
    id: id || undefined,
    name: toText(value.name, fallbackName),
    email: value.email ? toText(value.email) : undefined,
    phone: value.phone ? toText(value.phone) : undefined,
    businessName: value.businessName
      ? toText(value.businessName)
      : value.storeName
        ? toText(value.storeName)
        : undefined,
    avatar:
      typeof value.avatar === "string" || value.avatar === null
        ? value.avatar
        : typeof value.image === "string" || value.image === null
          ? value.image
          : undefined,
  };
}

function normalizeListingSummary(
  raw: unknown,
  fallbackTitle = "Listing",
): ListingSummary {
  const value = asRecord(raw);
  return {
    id: toText(value.id ?? value._id, "listing_unknown"),
    title: toText(value.title ?? value.name, fallbackTitle),
    price: toNumber(value.price),
    image: toText(value.image ?? value.thumbnail),
    category: value.category ? toText(value.category) : undefined,
    condition: value.condition ? toText(value.condition) : undefined,
    location: value.location ? toText(value.location) : undefined,
    sellerName: value.sellerName ? toText(value.sellerName) : undefined,
    status: value.status ? normalizeListingStatus(value.status) : undefined,
  };
}

function normalizeAdminListingItemStatus(
  value: unknown,
): AdminListingItemStatus {
  const status = toText(value).trim().toLowerCase();
  if (
    status === "pending" ||
    status === "approved" ||
    status === "rejected" ||
    status === "sold" ||
    status === "active"
  ) {
    return status;
  }
  return "pending";
}

function normalizeAdminListingItem(
  raw: unknown,
  index: number,
): AdminListingItem {
  const value = asRecord(raw);
  const imagesRaw = Array.isArray(value.images) ? value.images : [];
  const images = imagesRaw
    .map((image) => {
      if (typeof image === "string") return image.trim();
      const record = asRecord(image);
      return toText(record.url ?? record.secure_url ?? record.src);
    })
    .filter(Boolean);

  return {
    _id: toText(value._id ?? value.id, `listing_${index}`),
    title: toText(value.title ?? value.name, "Untitled listing"),
    description: toText(value.description),
    images,
    price: toNumber(value.price),
    condition: toText(value.condition, "Not specified"),
    location: toText(value.location, "Not specified"),
    categoryName: toText(value.categoryName ?? value.category, "Uncategorised"),
    sellerName: toText(value.sellerName, "Unknown seller"),
    sellerEmail: toText(value.sellerEmail ?? value.email),
    status: normalizeAdminListingItemStatus(value.status),
    isFeatured: toBoolean(value.isFeatured ?? value.featured),
    views: toNumber(value.views),
    rejectionReason: value.rejectionReason
      ? toText(value.rejectionReason)
      : undefined,
    createdAt: toText(value.createdAt, new Date(0).toISOString()),
  };
}

function normalizeShippingAddressValue(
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
    fullName: toText(record.fullName),
    phone: toText(record.phone),
    address: toText(record.address),
    city: toText(record.city),
    notes: toText(record.notes),
  };

  return Object.values(address).some(Boolean) ? address : undefined;
}

function formatShippingAddress(
  address: OrderShippingAddress | undefined,
): string | undefined {
  if (!address) return undefined;
  const formatted = [
    address.fullName,
    address.phone,
    address.address,
    address.city,
    address.notes,
  ]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
  return formatted || undefined;
}

function normalizeOrderPayment(raw: unknown): OrderPayment {
  const value = asRecord(raw);
  return {
    transactionId: toText(value.transactionId),
    method: toText(value.method, "—"),
    status: toText(value.status, "pending").trim().toLowerCase(),
    amount: toNumber(value.amount),
    createdAt:
      typeof value.createdAt === "string" || value.createdAt === null
        ? value.createdAt
        : undefined,
  };
}

function normalizeAdminOrder(raw: unknown, index: number): AdminOrder {
  const value = asRecord(raw);
  const listingRecord = asRecord(value.listing ?? value.item);
  const listing = normalizeListingSummary(
    Object.keys(listingRecord).length > 0
      ? {
          ...listingRecord,
          title:
            listingRecord.title ??
            listingRecord.name ??
            value.listingTitle,
          image:
            listingRecord.image ??
            listingRecord.thumbnail ??
            value.listingImage,
          sellerName: listingRecord.sellerName ?? value.sellerName,
        }
      : {
          title: value.listingTitle,
          image: value.listingImage,
          sellerName: value.sellerName,
        },
  );
  const buyer = normalizeParty(
    value.buyer ?? value.user ?? value.customer,
    toText(value.buyerName, "Buyer"),
  );
  if (!buyer.email && value.buyerEmail) buyer.email = toText(value.buyerEmail);
  if (!buyer.name || buyer.name === "Buyer") {
    buyer.name = toText(value.buyerName, buyer.name || "Buyer");
  }
  const seller = normalizeParty(
    value.seller,
    toText(value.sellerName, listing.sellerName ?? "Seller"),
  );
  const timelineRaw = Array.isArray(value.timeline) ? value.timeline : [];
  const shippingAddress = normalizeShippingAddressValue(value.shippingAddress);
  const deliveryAddress =
    formatShippingAddress(shippingAddress) ??
    (value.deliveryAddress
      ? toText(value.deliveryAddress)
      : value.address
        ? toText(value.address)
        : undefined);

  return {
    id: toText(value.id ?? value._id, `order_${index}`),
    orderNumber: value.orderNumber ? toText(value.orderNumber) : undefined,
    buyer,
    seller,
    listing,
    amount: toNumber(value.amount ?? value.total ?? listing.price),
    paymentStatus: normalizePaymentStatus(value.paymentStatus),
    paymentMethod: value.paymentMethod
      ? toText(value.paymentMethod)
      : value.method
        ? toText(value.method)
        : undefined,
    orderStatus: normalizeOrderStatus(value.orderStatus ?? value.status),
    refundRequested:
      toBoolean(value.refundRequested ?? value.refund_requested) ||
      toText(value.refundStatus ?? value.refund_status).toLowerCase() ===
        "requested",
    refundReason: value.refundReason
      ? toText(value.refundReason)
      : value.refundReason === null
        ? null
        : undefined,
    refundedAt:
      typeof value.refundedAt === "string" || value.refundedAt === null
        ? value.refundedAt
        : null,
    createdAt: toText(value.createdAt, new Date(0).toISOString()),
    updatedAt: value.updatedAt ? toText(value.updatedAt) : undefined,
    deliveryAddress,
    shippingAddress,
    timeline: timelineRaw.map((entry): OrderTimelineEvent => {
      const event = asRecord(entry);
      return {
        status: normalizeOrderStatus(event.status),
        label: event.label ? toText(event.label) : undefined,
        description: event.description ? toText(event.description) : undefined,
        timestamp:
          typeof event.timestamp === "string" || event.timestamp === null
            ? event.timestamp
            : typeof event.at === "string" || event.at === null
              ? event.at
              : undefined,
      };
    }),
  };
}

function normalizeAdminUserOrder(raw: unknown, index: number): AdminUserOrder {
  const value = asRecord(raw);
  return {
    id: toText(value._id ?? value.id, `order_${index}`),
    amount: toNumber(value.amount ?? value.total),
    status: normalizeOrderStatus(value.status ?? value.orderStatus),
    paymentStatus: normalizePaymentStatus(value.paymentStatus),
    createdAt: toText(value.createdAt, new Date(0).toISOString()),
    listingTitle: toText(
      value.listingTitle ?? asRecord(value.listing).title,
      "Listing",
    ),
    listingImage:
      typeof value.listingImage === "string"
        ? value.listingImage
        : typeof asRecord(value.listing).image === "string"
          ? toText(asRecord(value.listing).image)
          : undefined,
  };
}

function normalizeAdminUser(raw: unknown, index: number): AdminUser {
  const value = asRecord(raw);
  const ordersRaw = Array.isArray(value.orders) ? value.orders : [];

  return {
    id: toText(value.id ?? value._id, `user_${index}`),
    name: toText(value.name, "Unnamed user"),
    email: toText(value.email, "No email"),
    image:
      typeof value.image === "string" || value.image === null
        ? value.image
        : null,
    role: normalizeRole(value.role),
    isBanned: toBoolean(value.isBanned ?? value.banned),
    sellerStatus: value.sellerStatus
      ? normalizeSellerStatus(value.sellerStatus)
      : null,
    joinedAt: toText(
      value.joinedAt ?? value.createdAt,
      new Date(0).toISOString(),
    ),
    phone: value.phone ? toText(value.phone) : undefined,
    address: value.address ? toText(value.address) : undefined,
    orderCount: toNumber(value.orderCount) || ordersRaw.length,
    totalSpent: toNumber(value.totalSpent),
    orders: ordersRaw.map(normalizeAdminOrder),
  };
}

function normalizeSellerRowStatus(value: unknown): SellerRowStatus {
  const status = toText(value).trim().toLowerCase();
  if (status === "approved" || status === "rejected") return status;
  return "pending";
}

function normalizeSellerRowSource(value: unknown): SellerRowSource {
  return toText(value).trim().toLowerCase() === "registration"
    ? "registration"
    : "application";
}

function normalizeSellerRow(raw: unknown): SellerRow {
  const value = asRecord(raw);

  return {
    userId: toText(value.userId ?? value.id ?? value._id),
    name: toText(value.name, "Unnamed seller"),
    email: toText(value.email, "No email"),
    image:
      typeof value.image === "string" && value.image.trim()
        ? value.image
        : null,
    phone: toText(value.phone),
    isBanned: toBoolean(value.isBanned),
    sellerStatus: normalizeSellerRowStatus(value.sellerStatus),
    source: normalizeSellerRowSource(value.source),
    businessName: toText(value.businessName),
    businessDescription: toText(value.businessDescription),
    nidOrDocument:
      typeof value.nidOrDocument === "string" && value.nidOrDocument.trim()
        ? value.nidOrDocument
        : null,
    applicationId:
      value.applicationId === null || value.applicationId === undefined
        ? null
        : toText(value.applicationId) || null,
    createdAt: toText(value.createdAt, new Date(0).toISOString()),
  };
}

function normalizeAdminCategory(raw: unknown, index: number): AdminCategory {
  const value = asRecord(raw);
  return {
    id: toText(value.id ?? value._id, `category_${index}`),
    name: toText(value.name, "Untitled category"),
    description: toText(value.description),
    image:
      typeof value.image === "string" || value.image === null
        ? value.image
        : null,
    isActive:
      value.isActive === undefined ? true : toBoolean(value.isActive),
    listingCount: toNumber(value.listingCount),
    createdAt: toText(value.createdAt, new Date(0).toISOString()),
    updatedAt: value.updatedAt ? toText(value.updatedAt) : undefined,
  };
}

function normalizeAdminTransaction(raw: unknown, index: number): AdminTransaction {
  const value = asRecord(raw);
  const buyerRaw = value.buyer ?? value.user;
  const sellerRaw = value.seller;
  const buyer = normalizeParty(
    buyerRaw,
    toText(value.buyerName, "Buyer"),
  );
  if (!buyer.name || buyer.name === "Buyer") {
    buyer.name = toText(value.buyerName, buyer.name || "Buyer");
  }
  if (!buyer.email && value.buyerEmail) buyer.email = toText(value.buyerEmail);
  const seller = normalizeParty(
    sellerRaw,
    toText(value.sellerName, "Seller"),
  );
  if (!seller.name || seller.name === "Seller") {
    seller.name = toText(value.sellerName, seller.name || "Seller");
  }
  if (!seller.businessName && value.sellerBusinessName) {
    seller.businessName = toText(value.sellerBusinessName);
  }

  return {
    id: toText(
      value.transactionId ?? value.id ?? value._id,
      `txn_${index}`,
    ),
    orderId: toText(
      value.orderId ??
        asRecord(value.order)._id ??
        asRecord(value.order).id ??
        value.order,
    ),
    orderNumber: value.orderNumber
      ? toText(value.orderNumber)
      : asRecord(value.order).orderNumber
        ? toText(asRecord(value.order).orderNumber)
        : undefined,
    buyer,
    seller,
    amount: toNumber(value.amount ?? value.total),
    method: toText(value.method ?? value.paymentMethod, "—"),
    status: normalizeTransactionStatus(value.status),
    createdAt: toText(value.createdAt, new Date(0).toISOString()),
    listingTitle: toText(
      value.listingTitle ?? asRecord(value.listing).title,
      "",
    ) || undefined,
  };
}

function normalizeAdminReview(raw: unknown, index: number): AdminReview {
  const value = asRecord(raw);
  const reviewer = normalizeParty(
    value.reviewer ?? value.user ?? value.buyer,
    toText(value.reviewerName, "Reviewer"),
  );
  if (!reviewer.name || reviewer.name === "Reviewer") {
    reviewer.name = toText(value.reviewerName, reviewer.name || "Reviewer");
  }
  if (!reviewer.email && value.reviewerEmail) {
    reviewer.email = toText(value.reviewerEmail);
  }
  const seller = normalizeParty(
    value.seller,
    toText(value.sellerName, "Seller"),
  );
  if (!seller.name || seller.name === "Seller") {
    seller.name = toText(value.sellerName, seller.name || "Seller");
  }
  const listingRecord = asRecord(value.listing);

  return {
    id: toText(value.id ?? value._id, `review_${index}`),
    orderId: value.orderId ? toText(value.orderId) : undefined,
    reviewer,
    seller,
    listing: normalizeListingSummary(
      Object.keys(listingRecord).length > 0
        ? {
            ...listingRecord,
            title:
              listingRecord.title ??
              listingRecord.name ??
              value.listingTitle,
            sellerName: listingRecord.sellerName ?? value.sellerName,
          }
        : { title: value.listingTitle, sellerName: value.sellerName },
    ),
    rating: Math.max(1, Math.min(5, Math.round(toNumber(value.rating) || 1))),
    comment: toText(value.comment),
    createdAt: toText(value.createdAt, new Date(0).toISOString()),
    flagged: toBoolean(value.flagged ?? value.isReported ?? value.reported),
  };
}

const MONTH_FALLBACKS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function normalizeApplicationTrend(raw: unknown): AdminApplicationTrend[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry, index) => {
    const item = asRecord(entry);
    return {
      month: toText(
        item.month ?? item.label,
        MONTH_FALLBACKS[index] ?? `M${index + 1}`,
      ),
      applications: toNumber(
        item.applications ?? item.count ?? item.total ?? item.value,
      ),
      approved: toNumber(item.approved ?? item.approvals),
    };
  });
}

function normalizeMonthlyStats(raw: unknown): AdminMonthlyStat[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry, index) => {
    const item = asRecord(entry);
    return {
      month: toText(
        item.month ?? item.label,
        MONTH_FALLBACKS[index] ?? `M${index + 1}`,
      ),
      listings: toNumber(
        item.listings ?? item.listingCount ?? item.listing_count,
      ),
      orders: toNumber(item.orders ?? item.orderCount ?? item.order_count),
      revenue: toNumber(item.revenue ?? item.amount),
    };
  });
}

function normalizeAdminStats(raw: unknown): AdminStats {
  const record = asRecord(raw);
  const sellers = asRecord(record.totalSellers);
  const listings = asRecord(record.listings);
  const active = toNumber(listings.active);
  const pending = toNumber(listings.pending);
  const sold = toNumber(listings.sold);
  const rejected = toNumber(listings.rejected);
  const totalListings =
    toNumber(listings.total) || active + pending + sold + rejected;

  const topCategories = Array.isArray(record.topCategories)
    ? record.topCategories.map((entry) => {
        const item = asRecord(entry);
        return {
          name: toText(item.name ?? item.category, "Category"),
          count: toNumber(item.count ?? item.total ?? item.value),
        };
      })
    : [];

  return {
    totalUsers: toNumber(record.totalUsers),
    totalSellers: {
      pending: toNumber(sellers.pending),
      approved: toNumber(sellers.approved),
    },
    listings: {
      active,
      pending,
      sold,
      rejected,
      total: totalListings,
    },
    totalOrders: toNumber(record.totalOrders),
    totalRevenue: toNumber(record.totalRevenue),
    monthly: normalizeMonthlyStats(record.monthly),
    topCategories,
    pendingSellerApplications: toNumber(record.pendingSellerApplications),
    applicationTrend: normalizeApplicationTrend(record.applicationTrend),
  };
}

export async function getAdminStats(): Promise<ServiceResult<AdminStats>> {
  return {
    data: normalizeAdminStats(await apiFetch<unknown>("/stats/admin")),
  };
}

export async function getAdminUsers({
  search = "",
  role = "all",
  banned = false,
  page = 1,
  limit = 10,
}: AdminUsersQuery = {}): Promise<ServiceResult<PaginatedAdminUsers>> {
  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("limit", String(limit));
  if (search.trim()) query.set("search", search.trim());
  if (role !== "all") query.set("role", role);
  if (banned) query.set("banned", "true");

  const raw = await apiFetch<unknown>(`/admin/users?${query.toString()}`, {
    rawEnvelope: true,
  });
  const { items, pagination } = extractPaginated(
    raw,
    ["users"],
    page,
    limit,
  );

  return {
    data: {
      data: items.map(normalizeAdminUser),
      pagination,
    },
  };
}

export async function getAdminUserDetail(
  id: string,
): Promise<ServiceResult<AdminUserDetail>> {
  const raw = await apiFetch<unknown>(
    `/admin/users/${encodeURIComponent(id)}`,
    { rawEnvelope: true },
  );
  const payload = asRecord(raw);
  const inner = asRecord(payload.data ?? payload);
  const userRecord = asRecord(inner.user ?? inner);
  const ordersRaw = Array.isArray(inner.orders) ? inner.orders : [];

  return {
    data: {
      user: normalizeAdminUser(userRecord, 0),
      orders: ordersRaw.map(normalizeAdminUserOrder),
    },
  };
}

async function adminUserAction(
  id: string,
  action: "ban" | "unban" | "promote",
  fallbackMessage: string,
): Promise<ServiceResult<AdminUser | null>> {
  const raw = await apiFetch<unknown>(
    `/admin/users/${encodeURIComponent(id)}/${action}`,
    { method: "PATCH", rawEnvelope: true },
  );
  const payload = asRecord(raw);
  const dataRecord = asRecord(payload.data);
  const candidate = asRecord(
    dataRecord.user ??
      (Object.keys(dataRecord).length > 0 ? dataRecord : null) ??
      payload.user,
  );
  const user =
    Object.keys(candidate).length > 0
      ? normalizeAdminUser(candidate, 0)
      : null;

  return {
    data: user,
    message: readEnvelopeMessage(raw, fallbackMessage),
  };
}

export async function banAdminUser(
  id: string,
): Promise<ServiceResult<AdminUser | null>> {
  return adminUserAction(id, "ban", "User banned");
}

export async function unbanAdminUser(
  id: string,
): Promise<ServiceResult<AdminUser | null>> {
  return adminUserAction(id, "unban", "User unbanned");
}

export async function promoteAdminUser(
  id: string,
): Promise<ServiceResult<AdminUser | null>> {
  return adminUserAction(id, "promote", "User promoted to seller");
}

export async function getSellers(
  status?: SellerRowStatus,
): Promise<SellerRow[]> {
  const query = new URLSearchParams();
  if (status) query.set("status", status);
  const suffix = query.toString() ? `?${query.toString()}` : "";
  const raw = await apiFetch<unknown>(`/admin/sellers${suffix}`);
  return extractList(raw, ["sellers"]).map(normalizeSellerRow);
}

export async function approveSeller(userId: string): Promise<void> {
  await apiFetch<unknown>(
    `/admin/sellers/${encodeURIComponent(userId)}/approve`,
    { method: "PATCH" },
  );
}

export async function rejectSeller(
  userId: string,
  reason?: string,
): Promise<void> {
  const trimmedReason = reason?.trim() || undefined;

  await apiFetch<unknown>(
    `/admin/sellers/${encodeURIComponent(userId)}/reject`,
    {
      method: "PATCH",
      body: { reason: trimmedReason },
    },
  );
}

function readEnvelopeMessage(raw: unknown, fallback: string): string {
  const message = asRecord(raw).message;
  return typeof message === "string" && message.trim()
    ? message.trim()
    : fallback;
}

async function adminListingAction(
  id: string,
  action: "approve" | "reject" | "feature" | "unfeature",
  fallbackMessage: string,
  body?: unknown,
): Promise<string> {
  const raw = await apiFetch<unknown>(
    `/admin/listings/${encodeURIComponent(id)}/${action}`,
    { method: "PATCH", body, rawEnvelope: true },
  );
  return readEnvelopeMessage(raw, fallbackMessage);
}

export async function getAdminListings({
  search = "",
  status = "all",
  category = "",
  featured,
  sort = "newest",
  page = 1,
  limit = 10,
}: AdminListingItemsQuery = {}): Promise<PaginatedAdminListingItems> {
  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("limit", String(limit));
  query.set("sort", sort);
  if (search.trim()) query.set("search", search.trim());
  if (status !== "all") query.set("status", status);
  if (category && category !== "all") query.set("category", category);
  if (typeof featured === "boolean") query.set("featured", String(featured));

  const raw = await apiFetch<unknown>(`/admin/listings?${query.toString()}`, {
    rawEnvelope: true,
  });
  const { items, pagination } = extractPaginated(
    raw,
    ["listings"],
    page,
    limit,
  );

  return { data: items.map(normalizeAdminListingItem), pagination };
}

export async function approveAdminListing(id: string): Promise<string> {
  return adminListingAction(id, "approve", "Listing approved");
}

export async function rejectAdminListing(
  id: string,
  reason?: string,
): Promise<string> {
  const trimmed = reason?.trim();
  return adminListingAction(id, "reject", "Listing rejected", {
    reason: trimmed ? trimmed.slice(0, 300) : "",
  });
}

export async function featureAdminListing(id: string): Promise<string> {
  return adminListingAction(id, "feature", "Listing featured");
}

export async function unfeatureAdminListing(id: string): Promise<string> {
  return adminListingAction(id, "unfeature", "Listing unfeatured");
}

export async function deleteAdminListing(id: string): Promise<string> {
  const raw = await apiFetch<unknown>(
    `/admin/listings/${encodeURIComponent(id)}`,
    { method: "DELETE", rawEnvelope: true },
  );
  return readEnvelopeMessage(raw, "Listing removed");
}

export async function getAdminListingCategories(): Promise<
  AdminListingCategory[]
> {
  const raw = await apiFetch<unknown>("/categories");
  return extractList(raw, ["categories"]).map((entry, index) => {
    const value = asRecord(entry);
    return {
      _id: toText(value._id ?? value.id, `category_${index}`),
      name: toText(value.name, "Uncategorised"),
    };
  });
}

export async function getAdminCategories(): Promise<
  ServiceResult<AdminCategory[]>
> {
  const raw = await apiFetch<unknown>("/admin/categories", {
    rawEnvelope: true,
  });
  return {
    data: extractList(raw, ["categories"]).map(normalizeAdminCategory),
  };
}

function unwrapCategoryPayload(raw: unknown): unknown {
  const payload = asRecord(raw);
  const data = payload.data;
  if (data && typeof data === "object" && !Array.isArray(data)) {
    return asRecord(data).category ?? data;
  }
  return data ?? raw;
}

export async function createAdminCategory(
  input: AdminCategoryInput,
): Promise<ServiceResult<AdminCategory>> {
  const name = input.name.trim();
  if (!name) {
    throw new ApiError("Category name is required.", 400, {
      code: "CATEGORY_NAME_REQUIRED",
    });
  }

  const raw = await apiFetch<unknown>("/admin/categories", {
    method: "POST",
    body: { ...input, name },
    rawEnvelope: true,
  });
  return {
    data: normalizeAdminCategory(unwrapCategoryPayload(raw), 0),
    message: readEnvelopeMessage(raw, "Category created"),
  };
}

export async function updateAdminCategory(
  id: string,
  input: AdminCategoryUpdateInput,
): Promise<ServiceResult<AdminCategory>> {
  const body: Record<string, unknown> = { ...input };
  if (typeof input.name === "string") {
    const name = input.name.trim();
    if (!name) {
      throw new ApiError("Category name is required.", 400, {
        code: "CATEGORY_NAME_REQUIRED",
      });
    }
    body.name = name;
  }
  if (typeof input.description === "string") {
    body.description = input.description.trim();
  }

  const raw = await apiFetch<unknown>(
    `/admin/categories/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body,
      rawEnvelope: true,
    },
  );
  return {
    data: normalizeAdminCategory(unwrapCategoryPayload(raw), 0),
    message: readEnvelopeMessage(raw, "Category updated"),
  };
}

export async function deleteAdminCategory(
  id: string,
): Promise<ServiceResult<null>> {
  const raw = await apiFetch<unknown>(
    `/admin/categories/${encodeURIComponent(id)}`,
    { method: "DELETE", rawEnvelope: true },
  );
  return {
    data: null,
    message: readEnvelopeMessage(raw, "Category deleted"),
  };
}

export async function getAdminOrders({
  search = "",
  status = "all",
  paymentStatus = "all",
  from = "",
  to = "",
  page = 1,
  limit = 10,
}: AdminOrdersQuery = {}): Promise<ServiceResult<PaginatedAdminOrders>> {
  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("limit", String(limit));
  if (search.trim()) query.set("search", search.trim());
  if (status !== "all") query.set("status", status);
  if (paymentStatus !== "all") query.set("paymentStatus", paymentStatus);
  if (from.trim()) query.set("from", from.trim());
  if (to.trim()) query.set("to", to.trim());

  const raw = await apiFetch<unknown>(`/admin/orders?${query.toString()}`, {
    rawEnvelope: true,
  });
  const { items, pagination } = extractPaginated(
    raw,
    ["orders"],
    page,
    limit,
  );

  return {
    data: {
      data: items.map(normalizeAdminOrder),
      pagination,
    },
  };
}

export async function getAdminOrderDetail(
  id: string,
): Promise<ServiceResult<AdminOrderDetail>> {
  const raw = await apiFetch<unknown>(`/orders/${encodeURIComponent(id)}`, {
    rawEnvelope: true,
  });
  const payload = asRecord(raw);
  const inner = asRecord(payload.data ?? payload);
  const order = normalizeAdminOrder(inner, 0);
  const paymentsRaw = Array.isArray(inner.payments) ? inner.payments : [];

  return {
    data: {
      ...order,
      id: order.id || id,
      payments: paymentsRaw.map(normalizeOrderPayment),
    },
  };
}

export async function refundAdminOrder(
  id: string,
): Promise<ServiceResult<AdminOrder | null>> {
  const raw = await apiFetch<unknown>(
    `/admin/orders/${encodeURIComponent(id)}/refund`,
    { method: "PATCH", rawEnvelope: true },
  );
  const payload = asRecord(raw);
  const inner = payload.data;
  const candidate =
    inner && typeof inner === "object" && !Array.isArray(inner)
      ? asRecord(asRecord(inner).order ?? inner)
      : {};
  const order =
    Object.keys(candidate).length > 0
      ? normalizeAdminOrder(candidate, 0)
      : null;
  return {
    data: order,
    message: readEnvelopeMessage(raw, "Refund processed"),
  };
}

async function getPaymentsPage(
  path: string,
  {
    page = 1,
    limit = 10,
    status = "all",
  }: AdminTransactionsQuery = {},
): Promise<ServiceResult<PaginatedAdminTransactions>> {
  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("limit", String(limit));
  if (status !== "all") query.set("status", status);

  const raw = await apiFetch<unknown>(`${path}?${query.toString()}`, {
    rawEnvelope: true,
  });
  const { items, pagination } = extractPaginated(
    raw,
    ["payments", "transactions"],
    page,
    limit,
  );

  return {
    data: {
      data: items.map(normalizeAdminTransaction),
      pagination,
    },
  };
}

export async function getAdminTransactions(
  query: AdminTransactionsQuery = {},
): Promise<ServiceResult<PaginatedAdminTransactions>> {
  return getPaymentsPage("/payments/all", query);
}

export async function getMyPayments(
  query: AdminTransactionsQuery = {},
): Promise<ServiceResult<PaginatedAdminTransactions>> {
  return getPaymentsPage("/payments/my", query);
}

export async function getSellerPayments(
  query: AdminTransactionsQuery = {},
): Promise<ServiceResult<PaginatedAdminTransactions>> {
  return getPaymentsPage("/payments/sales", query);
}

export async function getAdminReviews({
  rating = "all",
  page = 1,
  limit = 10,
}: AdminReviewsQuery = {}): Promise<ServiceResult<PaginatedAdminReviews>> {
  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("limit", String(limit));
  if (rating !== "all") query.set("rating", String(rating));

  const raw = await apiFetch<unknown>(`/reviews?${query.toString()}`, {
    rawEnvelope: true,
  });
  const { items, pagination } = extractPaginated(
    raw,
    ["reviews"],
    page,
    limit,
  );

  return {
    data: {
      data: items.map(normalizeAdminReview),
      pagination,
    },
  };
}

export async function deleteAdminReview(
  id: string,
): Promise<ServiceResult<null>> {
  const raw = await apiFetch<unknown>(
    `/reviews/${encodeURIComponent(id)}`,
    { method: "DELETE", rawEnvelope: true },
  );
  return {
    data: null,
    message: readEnvelopeMessage(raw, "Review removed"),
  };
}

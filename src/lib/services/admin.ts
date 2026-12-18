"use client";

import { apiFetch, ApiError, isMockableApiError } from "@/lib/api";
import {
  MOCK_ADMIN_CATEGORIES,
  MOCK_ADMIN_LISTINGS,
  MOCK_ADMIN_ORDERS,
  MOCK_ADMIN_REVIEWS,
  MOCK_ADMIN_SELLERS,
  MOCK_ADMIN_TRANSACTIONS,
  MOCK_ADMIN_USERS,
  buildMockAdminStats,
  nextMockSellerId,
  refreshMockAdminDerived,
} from "@/lib/mock/admin";
import type { ServiceResult } from "@/lib/services/result";
import type {
  AdminApplicationTrend,
  AdminCategory,
  AdminCategoryInput,
  AdminListing,
  AdminListingSort,
  AdminListingsQuery,
  AdminMonthlyCount,
  AdminMonthlyRevenue,
  AdminOrder,
  AdminOrdersQuery,
  AdminReview,
  AdminRole,
  AdminSeller,
  AdminSellersQuery,
  AdminSellerStatus,
  AdminStats,
  AdminTransaction,
  AdminTransactionStatus,
  AdminUser,
  AdminUsersQuery,
  PaginatedAdminListings,
  PaginatedAdminOrders,
  PaginatedAdminUsers,
} from "@/lib/types/admin";
import type {
  ListingStatus,
  ListingSummary,
  OrderParty,
  OrderStatus,
  OrderTimelineEvent,
  PaginationMeta,
  PaymentStatus,
} from "@/lib/types/user";

/**
 * TEMPORARY PREVIEW FALLBACKS
 * TODO: Remove the mock fallbacks from each service once the admin backend
 * endpoints are live. Every fallback returns `isMock: true` so pages can label
 * preview data and so it is obvious in code and UI which values are not live.
 */
async function withMock<T>(
  live: () => Promise<T>,
  fallback: () => T,
): Promise<ServiceResult<T>> {
  try {
    return { data: await live(), isMock: false };
  } catch (error) {
    if (isMockableApiError(error)) {
      return { data: fallback(), isMock: true };
    }
    throw error;
  }
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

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
  for (const key of [...keys, "data", "items", "results"]) {
    if (Array.isArray(record[key])) return record[key] as unknown[];
  }
  return [];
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
      pagination: buildPagination(undefined, fallbackPage, fallbackLimit, raw.length),
    };
  }

  const record = asRecord(raw);
  let items: unknown[] = [];

  for (const key of [...keys, "data", "items", "results"]) {
    if (Array.isArray(record[key])) {
      items = record[key] as unknown[];
      break;
    }
  }

  return {
    items,
    pagination: buildPagination(
      record.pagination ?? record.meta,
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

function paginateMock<T>(
  items: T[],
  page: number,
  limit: number,
): { data: T[]; pagination: PaginationMeta } {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;

  return {
    data: items.slice(start, start + limit),
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPrevPage: safePage > 1,
    },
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
  if (
    status === "completed" ||
    status === "pending" ||
    status === "failed" ||
    status === "refunded"
  ) {
    return status;
  }
  if (status === "paid" || status === "success") return "completed";
  if (status === "cancelled" || status === "canceled") return "failed";
  return "pending";
}

function normalizeParty(raw: unknown, fallbackName = "Unknown"): OrderParty {
  const value = asRecord(raw);
  return {
    id: value.id ? toText(value.id) : undefined,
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
    id: toText(value.id, "listing_unknown"),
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

function normalizeAdminListing(raw: unknown, index: number): AdminListing {
  const value = asRecord(raw);
  const seller = normalizeParty(value.seller, toText(value.sellerName, "Seller"));

  return {
    id: toText(value.id, `listing_${index}`),
    title: toText(value.title ?? value.name, "Untitled listing"),
    price: toNumber(value.price),
    image: toText(value.image ?? value.thumbnail),
    category: toText(value.category ?? value.categoryName, "Uncategorised"),
    condition: value.condition ? toText(value.condition) : undefined,
    location: value.location ? toText(value.location) : undefined,
    status: normalizeListingStatus(value.status),
    featured: toBoolean(value.featured ?? value.isFeatured),
    seller,
    createdAt: toText(value.createdAt, new Date(0).toISOString()),
    views: value.views === undefined ? undefined : toNumber(value.views),
  };
}

function normalizeAdminOrder(raw: unknown, index: number): AdminOrder {
  const value = asRecord(raw);
  const listing = normalizeListingSummary(value.listing ?? value.item);
  const buyer = normalizeParty(value.buyer ?? value.user ?? value.customer);
  const seller = normalizeParty(
    value.seller,
    toText(value.sellerName, listing.sellerName ?? "Seller"),
  );
  const timelineRaw = Array.isArray(value.timeline) ? value.timeline : [];

  return {
    id: toText(value.id, `order_${index}`),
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
    deliveryAddress: value.deliveryAddress
      ? toText(value.deliveryAddress)
      : value.address
        ? toText(value.address)
        : undefined,
    timeline: timelineRaw.map((entry): OrderTimelineEvent => {
      const event = asRecord(entry);
      return {
        status: normalizeOrderStatus(event.status),
        label: event.label ? toText(event.label) : undefined,
        description: event.description ? toText(event.description) : undefined,
        timestamp:
          typeof event.timestamp === "string" || event.timestamp === null
            ? event.timestamp
            : undefined,
      };
    }),
  };
}

function normalizeAdminUser(raw: unknown, index: number): AdminUser {
  const value = asRecord(raw);
  const ordersRaw = Array.isArray(value.orders) ? value.orders : [];

  return {
    id: toText(value.id, `user_${index}`),
    name: toText(value.name, "Unnamed user"),
    email: toText(value.email, "No email"),
    image:
      typeof value.image === "string" || value.image === null
        ? value.image
        : null,
    role: normalizeRole(value.role),
    isBanned: toBoolean(value.isBanned ?? value.banned),
    sellerStatus: value.sellerStatus ? normalizeSellerStatus(value.sellerStatus) : null,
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

function normalizeAdminSeller(raw: unknown, index: number): AdminSeller {
  const value = asRecord(raw);
  const listingsRaw = Array.isArray(value.listings) ? value.listings : [];
  const salesRaw = Array.isArray(value.recentSales ?? value.salesList)
    ? ((value.recentSales ?? value.salesList) as unknown[])
    : [];
  const listings = listingsRaw.map(normalizeAdminListing);

  return {
    id: toText(value.id, `seller_${index}`),
    userId: value.userId ? toText(value.userId) : undefined,
    name: toText(value.name, "Seller"),
    businessName: toText(value.businessName ?? value.storeName, "Storefront"),
    businessDescription: toText(
      value.businessDescription ?? value.description,
      "No business description provided.",
    ),
    email: toText(value.email, "No email"),
    phone: value.phone ? toText(value.phone) : undefined,
    image:
      typeof value.image === "string" || value.image === null
        ? value.image
        : null,
    documentUrl: toText(
      value.documentUrl ?? value.nidOrDocument ?? value.document,
    ),
    status: toBoolean(value.isSuspended)
      ? "suspended"
      : normalizeSellerStatus(value.status),
    rejectionReason: value.rejectionReason
      ? toText(value.rejectionReason)
      : null,
    submittedAt: toText(
      value.submittedAt ?? value.createdAt,
      new Date(0).toISOString(),
    ),
    approvedAt: value.approvedAt ? toText(value.approvedAt) : null,
    suspendedAt: value.suspendedAt ? toText(value.suspendedAt) : null,
    listingCount: toNumber(value.listingCount) || listings.length,
    sales: toNumber(value.sales ?? value.salesCount),
    revenue: toNumber(value.revenue),
    listings,
    recentSales: salesRaw.map(normalizeAdminOrder),
  };
}

function normalizeAdminCategory(raw: unknown, index: number): AdminCategory {
  const value = asRecord(raw);
  return {
    id: toText(value.id, `category_${index}`),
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
  return {
    id: toText(value.id ?? value.transactionId, `txn_${index}`),
    orderId: toText(value.orderId ?? asRecord(value.order).id),
    orderNumber: value.orderNumber
      ? toText(value.orderNumber)
      : asRecord(value.order).orderNumber
        ? toText(asRecord(value.order).orderNumber)
        : undefined,
    buyer: normalizeParty(value.buyer ?? value.user),
    seller: normalizeParty(value.seller),
    amount: toNumber(value.amount ?? value.total),
    method: toText(value.method ?? value.paymentMethod, "—"),
    status: normalizeTransactionStatus(value.status),
    createdAt: toText(value.createdAt, new Date(0).toISOString()),
  };
}

function normalizeAdminReview(raw: unknown, index: number): AdminReview {
  const value = asRecord(raw);
  return {
    id: toText(value.id, `review_${index}`),
    orderId: value.orderId ? toText(value.orderId) : undefined,
    reviewer: normalizeParty(value.reviewer ?? value.user ?? value.buyer),
    seller: normalizeParty(value.seller),
    listing: normalizeListingSummary(value.listing),
    rating: Math.max(1, Math.min(5, Math.round(toNumber(value.rating) || 1))),
    comment: toText(value.comment),
    createdAt: toText(value.createdAt, new Date(0).toISOString()),
    flagged: toBoolean(value.flagged ?? value.isReported ?? value.reported),
  };
}

const MONTH_FALLBACKS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function normalizeMonthlyCounts(raw: unknown): AdminMonthlyCount[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry, index) => {
    if (typeof entry === "number") {
      return {
        month: MONTH_FALLBACKS[index] ?? `M${index + 1}`,
        count: entry,
      };
    }
    const item = asRecord(entry);
    return {
      month: toText(
        item.month ?? item.label,
        MONTH_FALLBACKS[index] ?? `M${index + 1}`,
      ),
      count: toNumber(item.count ?? item.value ?? item.total),
    };
  });
}

function normalizeMonthlyRevenue(raw: unknown): AdminMonthlyRevenue[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry, index) => {
    if (typeof entry === "number") {
      return {
        month: MONTH_FALLBACKS[index] ?? `M${index + 1}`,
        amount: entry,
      };
    }
    const item = asRecord(entry);
    return {
      month: toText(
        item.month ?? item.label,
        MONTH_FALLBACKS[index] ?? `M${index + 1}`,
      ),
      amount: toNumber(item.amount ?? item.revenue ?? item.value ?? item.total),
    };
  });
}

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

function normalizeAdminStats(raw: unknown): AdminStats {
  const record = asRecord(raw);
  const sellers = asRecord(record.totalSellers);
  const listings = asRecord(record.listings);
  const active = toNumber(listings.active);
  const pending = toNumber(listings.pending);
  const sold = toNumber(listings.sold);
  const totalListings = toNumber(listings.total) || active + pending + sold;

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
      total: totalListings,
    },
    totalOrders: toNumber(record.totalOrders),
    totalRevenue: toNumber(record.totalRevenue),
    monthlyListings: normalizeMonthlyCounts(record.monthlyListings),
    monthlyOrders: normalizeMonthlyCounts(record.monthlyOrders),
    monthlyRevenue: normalizeMonthlyRevenue(record.monthlyRevenue),
    topCategories,
    pendingSellerApplications: toNumber(record.pendingSellerApplications),
    applicationTrend: normalizeApplicationTrend(record.applicationTrend),
  };
}

function findMockUser(id: string): AdminUser {
  const user = MOCK_ADMIN_USERS.find((item) => item.id === id);
  if (!user) {
    throw new ApiError(
      "We couldn't find that user. They may have been removed.",
      404,
      { code: "USER_NOT_FOUND" },
    );
  }
  return user;
}

function findMockSeller(id: string): AdminSeller {
  const seller = MOCK_ADMIN_SELLERS.find((item) => item.id === id);
  if (!seller) {
    throw new ApiError(
      "We couldn't find that seller application.",
      404,
      { code: "SELLER_NOT_FOUND" },
    );
  }
  return seller;
}

function findMockListing(id: string): AdminListing {
  const listing = MOCK_ADMIN_LISTINGS.find((item) => item.id === id);
  if (!listing) {
    throw new ApiError(
      "We couldn't find that listing. It may have been removed.",
      404,
      { code: "LISTING_NOT_FOUND" },
    );
  }
  return listing;
}

function findMockCategory(id: string): AdminCategory {
  const category = MOCK_ADMIN_CATEGORIES.find((item) => item.id === id);
  if (!category) {
    throw new ApiError(
      "We couldn't find that category. It may have been removed.",
      404,
      { code: "CATEGORY_NOT_FOUND" },
    );
  }
  return category;
}

function findMockOrder(id: string): AdminOrder {
  const order = MOCK_ADMIN_ORDERS.find((item) => item.id === id);
  if (!order) {
    throw new ApiError(
      "We couldn't find that order. It may have been removed.",
      404,
      { code: "ORDER_NOT_FOUND" },
    );
  }
  return order;
}

function assertUniqueCategoryName(name: string, excludeId?: string) {
  const normalized = name.trim().toLowerCase();
  const duplicate = MOCK_ADMIN_CATEGORIES.some(
    (category) =>
      category.id !== excludeId &&
      category.name.trim().toLowerCase() === normalized,
  );
  if (duplicate) {
    throw new ApiError(
      `A category named “${name.trim()}” already exists. Choose a different name.`,
      409,
      { code: "CATEGORY_NAME_TAKEN" },
    );
  }
}

export async function getAdminStats(): Promise<ServiceResult<AdminStats>> {
  return withMock(
    async () => normalizeAdminStats(await apiFetch<unknown>("/stats/admin")),
    () => clone(buildMockAdminStats()),
  );
}

export async function getAdminUsers({
  search = "",
  page = 1,
  limit = 8,
}: AdminUsersQuery = {}): Promise<ServiceResult<PaginatedAdminUsers>> {
  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("limit", String(limit));
  if (search.trim()) query.set("search", search.trim());

  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/users?${query.toString()}`,
      );
      const { items, pagination } = extractPaginated(
        raw,
        ["users"],
        page,
        limit,
      );
      return {
        data: items.map(normalizeAdminUser),
        pagination,
      };
    },
    () => {
      refreshMockAdminDerived();
      const needle = search.trim().toLowerCase();
      const filtered = MOCK_ADMIN_USERS.filter((user) => {
        if (!needle) return true;
        return [user.id, user.name, user.email, user.role]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      })
        .slice()
        .sort((a, b) => b.joinedAt.localeCompare(a.joinedAt));

      return clone(paginateMock(filtered, page, limit));
    },
  );
}

export async function banAdminUser(
  id: string,
): Promise<ServiceResult<AdminUser | null>> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/users/${encodeURIComponent(id)}/ban`,
        { method: "PATCH" },
      );
      return raw ? normalizeAdminUser(raw, 0) : null;
    },
    () => {
      const user = findMockUser(id);
      if (user.role === "admin") {
        throw new ApiError(
          "Admin accounts can't be banned from the user list.",
          403,
          { code: "CANNOT_BAN_ADMIN" },
        );
      }
      user.isBanned = true;
      return clone(user);
    },
  );
}

export async function unbanAdminUser(
  id: string,
): Promise<ServiceResult<AdminUser | null>> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/users/${encodeURIComponent(id)}/unban`,
        { method: "PATCH" },
      );
      return raw ? normalizeAdminUser(raw, 0) : null;
    },
    () => {
      const user = findMockUser(id);
      user.isBanned = false;
      return clone(user);
    },
  );
}

export async function promoteAdminUser(
  id: string,
): Promise<ServiceResult<AdminUser | null>> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/users/${encodeURIComponent(id)}/promote`,
        { method: "PATCH" },
      );
      return raw ? normalizeAdminUser(raw, 0) : null;
    },
    () => {
      const user = findMockUser(id);
      if (user.role === "admin") {
        throw new ApiError(
          "This account already has administrator access.",
          400,
          { code: "ALREADY_ADMIN" },
        );
      }
      if (user.role === "seller") {
        throw new ApiError(
          "This user is already a seller.",
          409,
          { code: "ALREADY_SELLER" },
        );
      }

      const now = new Date().toISOString();
      user.role = "seller";
      user.sellerStatus = "approved";

      const existingSeller = MOCK_ADMIN_SELLERS.find(
        (seller) => seller.userId === user.id || seller.email === user.email,
      );
      if (existingSeller) {
        existingSeller.status = "approved";
        existingSeller.rejectionReason = null;
        existingSeller.approvedAt = now;
        existingSeller.suspendedAt = null;
      } else {
        MOCK_ADMIN_SELLERS.push({
          id: nextMockSellerId(),
          userId: user.id,
          name: user.name,
          businessName: `${user.name.split(" ")[0] ?? user.name}'s Store`,
          businessDescription:
            "Seller account promoted directly by a marketplace administrator.",
          email: user.email,
          phone: user.phone,
          image: user.image ?? null,
          documentUrl: "",
          status: "approved",
          submittedAt: now,
          approvedAt: now,
          listingCount: 0,
          sales: 0,
          revenue: 0,
          listings: [],
          recentSales: [],
        });
      }

      refreshMockAdminDerived();
      return clone(user);
    },
  );
}

export async function getAdminSellers({
  status = "all",
}: AdminSellersQuery = {}): Promise<ServiceResult<AdminSeller[]>> {
  const query = new URLSearchParams();
  if (status !== "all") query.set("status", status);

  return withMock(
    async () => {
      const suffix = query.toString() ? `?${query.toString()}` : "";
      const raw = await apiFetch<unknown>(`/admin/sellers${suffix}`);
      return extractList(raw, ["sellers"]).map(normalizeAdminSeller);
    },
    () => {
      refreshMockAdminDerived();
      const filtered =
        status === "all"
          ? MOCK_ADMIN_SELLERS
          : MOCK_ADMIN_SELLERS.filter((seller) => seller.status === status);
      return clone(filtered);
    },
  );
}

export async function approveAdminSeller(
  id: string,
  reason?: string,
): Promise<ServiceResult<AdminSeller | null>> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/sellers/${encodeURIComponent(id)}/approve`,
        { method: "PATCH", body: reason ? { reason } : undefined },
      );
      return raw ? normalizeAdminSeller(raw, 0) : null;
    },
    () => {
      const seller = findMockSeller(id);
      const now = new Date().toISOString();
      seller.status = "approved";
      seller.rejectionReason = null;
      seller.approvedAt = now;
      seller.suspendedAt = null;

      const user = MOCK_ADMIN_USERS.find(
        (item) => item.id === seller.userId || item.email === seller.email,
      );
      if (user) {
        user.role = "seller";
        user.sellerStatus = "approved";
      }

      refreshMockAdminDerived();
      return clone(seller);
    },
  );
}

export async function rejectAdminSeller(
  id: string,
  reason: string,
): Promise<ServiceResult<AdminSeller | null>> {
  const trimmedReason = reason.trim();
  if (!trimmedReason) {
    throw new ApiError(
      "Please include a short reason so the applicant knows what to fix.",
      400,
      { code: "REJECTION_REASON_REQUIRED" },
    );
  }

  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/sellers/${encodeURIComponent(id)}/reject`,
        { method: "PATCH", body: { reason: trimmedReason } },
      );
      return raw ? normalizeAdminSeller(raw, 0) : null;
    },
    () => {
      const seller = findMockSeller(id);
      seller.status = "rejected";
      seller.rejectionReason = trimmedReason;
      seller.approvedAt = null;
      seller.suspendedAt = null;

      const user = MOCK_ADMIN_USERS.find(
        (item) => item.id === seller.userId || item.email === seller.email,
      );
      if (user) {
        user.role = "user";
        user.sellerStatus = "rejected";
      }

      refreshMockAdminDerived();
      return clone(seller);
    },
  );
}

export async function suspendAdminSeller(
  id: string,
): Promise<ServiceResult<AdminSeller | null>> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/sellers/${encodeURIComponent(id)}/suspend`,
        { method: "PATCH" },
      );
      return raw ? normalizeAdminSeller(raw, 0) : null;
    },
    () => {
      const seller = findMockSeller(id);
      seller.status = "suspended";
      seller.suspendedAt = new Date().toISOString();

      const user = MOCK_ADMIN_USERS.find(
        (item) => item.id === seller.userId || item.email === seller.email,
      );
      if (user) {
        user.role = "seller";
        user.sellerStatus = "suspended";
      }

      refreshMockAdminDerived();
      return clone(seller);
    },
  );
}

/**
 * Bans the seller's linked user account and suspends their storefront.
 * Composes the existing ban-user and suspend-seller endpoints.
 */
export async function banAdminSeller(
  seller: AdminSeller,
): Promise<ServiceResult<boolean>> {
  if (!seller.userId) {
    throw new ApiError(
      "This seller isn't linked to a user account, so it can only be suspended.",
      400,
      { code: "SELLER_HAS_NO_USER" },
    );
  }

  const banned = await banAdminUser(seller.userId);
  const suspended = await suspendAdminSeller(seller.id);
  return { data: true, isMock: banned.isMock || suspended.isMock };
}

function compareListings(
  sort: AdminListingSort,
): (a: AdminListing, b: AdminListing) => number {
  switch (sort) {
    case "oldest":
      return (a, b) => a.createdAt.localeCompare(b.createdAt);
    case "price-high":
      return (a, b) => b.price - a.price;
    case "price-low":
      return (a, b) => a.price - b.price;
    case "title":
      return (a, b) => a.title.localeCompare(b.title);
    case "newest":
    default:
      return (a, b) => b.createdAt.localeCompare(a.createdAt);
  }
}

export async function getAdminListings({
  search = "",
  status = "all",
  category = "all",
  sort = "newest",
  page = 1,
  limit = 8,
}: AdminListingsQuery = {}): Promise<ServiceResult<PaginatedAdminListings>> {
  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("limit", String(limit));
  query.set("sort", sort);
  if (search.trim()) query.set("search", search.trim());
  if (status !== "all") query.set("status", status);
  if (category !== "all") query.set("category", category);

  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/listings?${query.toString()}`,
      );
      const { items, pagination } = extractPaginated(
        raw,
        ["listings"],
        page,
        limit,
      );
      return {
        data: items.map(normalizeAdminListing),
        pagination,
      };
    },
    () => {
      const needle = search.trim().toLowerCase();
      const filtered = MOCK_ADMIN_LISTINGS.filter((listing) => {
        if (status !== "all" && listing.status !== status) return false;
        if (category !== "all" && listing.category !== category) return false;
        if (!needle) return true;

        const haystack = [
          listing.id,
          listing.title,
          listing.category,
          listing.condition ?? "",
          listing.seller.name,
          listing.seller.businessName ?? "",
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(needle);
      })
        .slice()
        .sort(compareListings(sort));

      return clone(paginateMock(filtered, page, limit));
    },
  );
}

export async function approveAdminListing(
  id: string,
): Promise<ServiceResult<AdminListing | null>> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/listings/${encodeURIComponent(id)}/approve`,
        { method: "PATCH" },
      );
      return raw ? normalizeAdminListing(raw, 0) : null;
    },
    () => {
      const listing = findMockListing(id);
      listing.status = "active";
      return clone(listing);
    },
  );
}

export async function rejectAdminListing(
  id: string,
): Promise<ServiceResult<AdminListing | null>> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/listings/${encodeURIComponent(id)}/reject`,
        { method: "PATCH" },
      );
      return raw ? normalizeAdminListing(raw, 0) : null;
    },
    () => {
      const listing = findMockListing(id);
      listing.status = "rejected";
      listing.featured = false;
      return clone(listing);
    },
  );
}

export async function featureAdminListing(
  id: string,
): Promise<ServiceResult<AdminListing | null>> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/listings/${encodeURIComponent(id)}/feature`,
        { method: "PATCH" },
      );
      return raw ? normalizeAdminListing(raw, 0) : null;
    },
    () => {
      const listing = findMockListing(id);
      listing.featured = true;
      return clone(listing);
    },
  );
}

export async function unfeatureAdminListing(
  id: string,
): Promise<ServiceResult<AdminListing | null>> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/listings/${encodeURIComponent(id)}/unfeature`,
        { method: "PATCH" },
      );
      return raw ? normalizeAdminListing(raw, 0) : null;
    },
    () => {
      const listing = findMockListing(id);
      listing.featured = false;
      return clone(listing);
    },
  );
}

export async function deleteAdminListing(
  id: string,
): Promise<ServiceResult<null>> {
  return withMock(
    async () => {
      await apiFetch<unknown>(
        `/admin/listings/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      return null;
    },
    () => {
      const index = MOCK_ADMIN_LISTINGS.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new ApiError(
          "We couldn't find that listing. It may have already been removed.",
          404,
          { code: "LISTING_NOT_FOUND" },
        );
      }
      MOCK_ADMIN_LISTINGS.splice(index, 1);
      refreshMockAdminDerived();
      return null;
    },
  );
}

export async function getAdminCategories(): Promise<
  ServiceResult<AdminCategory[]>
> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>("/admin/categories");
      return extractList(raw, ["categories"]).map(normalizeAdminCategory);
    },
    () => {
      refreshMockAdminDerived();
      return clone(MOCK_ADMIN_CATEGORIES);
    },
  );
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

  return withMock(
    async () => {
      const raw = await apiFetch<unknown>("/admin/categories", {
        method: "POST",
        body: { ...input, name },
      });
      return normalizeAdminCategory(raw, 0);
    },
    () => {
      assertUniqueCategoryName(name);
      const now = new Date().toISOString();
      const category: AdminCategory = {
        id: `cat_mock_${Date.now()}`,
        name,
        description: input.description.trim(),
        image: input.image?.trim() || null,
        isActive: input.isActive,
        listingCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      MOCK_ADMIN_CATEGORIES.push(category);
      return clone(category);
    },
  );
}

export async function updateAdminCategory(
  id: string,
  input: AdminCategoryInput,
): Promise<ServiceResult<AdminCategory>> {
  const name = input.name.trim();
  if (!name) {
    throw new ApiError("Category name is required.", 400, {
      code: "CATEGORY_NAME_REQUIRED",
    });
  }

  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/categories/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: { ...input, name },
        },
      );
      return normalizeAdminCategory(raw, 0);
    },
    () => {
      const category = findMockCategory(id);
      assertUniqueCategoryName(name, id);
      const previousName = category.name;
      category.name = name;
      category.description = input.description.trim();
      category.image = input.image?.trim() || null;
      category.isActive = input.isActive;
      category.updatedAt = new Date().toISOString();

      if (previousName !== name) {
        for (const listing of MOCK_ADMIN_LISTINGS) {
          if (listing.category === previousName) listing.category = name;
        }
        for (const seller of MOCK_ADMIN_SELLERS) {
          for (const listing of seller.listings) {
            if (listing.category === previousName) listing.category = name;
          }
        }
      }

      refreshMockAdminDerived();
      return clone(category);
    },
  );
}

export async function deleteAdminCategory(
  id: string,
): Promise<ServiceResult<null>> {
  return withMock(
    async () => {
      await apiFetch<unknown>(
        `/admin/categories/${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      return null;
    },
    () => {
      const category = findMockCategory(id);
      const count = MOCK_ADMIN_LISTINGS.filter(
        (listing) => listing.category === category.name,
      ).length;
      if (count > 0) {
        throw new ApiError(
          `“${category.name}” has ${count} listing${count === 1 ? "" : "s"}. Reassign or remove those listings before deleting this category.`,
          409,
          { code: "CATEGORY_HAS_LISTINGS" },
        );
      }

      const index = MOCK_ADMIN_CATEGORIES.findIndex(
        (item) => item.id === category.id,
      );
      if (index !== -1) MOCK_ADMIN_CATEGORIES.splice(index, 1);
      return null;
    },
  );
}

export async function getAdminOrders({
  search = "",
  status = "all",
  paymentStatus = "all",
  from = "",
  to = "",
  page = 1,
  limit = 8,
}: AdminOrdersQuery = {}): Promise<ServiceResult<PaginatedAdminOrders>> {
  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("limit", String(limit));
  if (search.trim()) query.set("search", search.trim());
  if (status !== "all") query.set("status", status);
  if (paymentStatus !== "all") query.set("paymentStatus", paymentStatus);
  if (from.trim()) query.set("from", from.trim());
  if (to.trim()) query.set("to", to.trim());

  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/orders?${query.toString()}`,
      );
      const { items, pagination } = extractPaginated(
        raw,
        ["orders"],
        page,
        limit,
      );
      return {
        data: items.map(normalizeAdminOrder),
        pagination,
      };
    },
    () => {
      const needle = search.trim().toLowerCase();
      const filtered = MOCK_ADMIN_ORDERS.filter((order) => {
        if (status !== "all" && order.orderStatus !== status) return false;
        if (
          paymentStatus !== "all" &&
          order.paymentStatus !== paymentStatus
        ) {
          return false;
        }

        const date = order.createdAt.slice(0, 10);
        if (from && date < from) return false;
        if (to && date > to) return false;

        if (!needle) return true;
        const haystack = [
          order.id,
          order.orderNumber ?? "",
          order.buyer.name,
          order.buyer.email ?? "",
          order.seller.name,
          order.seller.businessName ?? "",
          order.listing.title,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(needle);
      })
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

      return clone(paginateMock(filtered, page, limit));
    },
  );
}

export async function refundAdminOrder(
  id: string,
): Promise<ServiceResult<AdminOrder | null>> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>(
        `/admin/orders/${encodeURIComponent(id)}/refund`,
        { method: "PATCH" },
      );
      return raw ? normalizeAdminOrder(raw, 0) : null;
    },
    () => {
      const order = findMockOrder(id);
      if (order.paymentStatus === "refunded") {
        throw new ApiError(
          "This order has already been refunded.",
          409,
          { code: "ORDER_ALREADY_REFUNDED" },
        );
      }

      const now = new Date().toISOString();
      order.paymentStatus = "refunded";
      order.refundRequested = false;
      order.refundedAt = now;
      order.updatedAt = now;

      const transaction = MOCK_ADMIN_TRANSACTIONS.find(
        (item) => item.orderId === order.id,
      );
      if (transaction) transaction.status = "refunded";

      return clone(order);
    },
  );
}

export async function getAdminTransactions(): Promise<
  ServiceResult<AdminTransaction[]>
> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>("/admin/transactions");
      return extractList(raw, ["transactions"]).map(normalizeAdminTransaction);
    },
    () => clone(MOCK_ADMIN_TRANSACTIONS),
  );
}

export async function getAdminReviews(): Promise<
  ServiceResult<AdminReview[]>
> {
  return withMock(
    async () => {
      const raw = await apiFetch<unknown>("/admin/reviews");
      return extractList(raw, ["reviews"]).map(normalizeAdminReview);
    },
    () => clone(MOCK_ADMIN_REVIEWS),
  );
}

export async function deleteAdminReview(
  id: string,
): Promise<ServiceResult<null>> {
  return withMock(
    async () => {
      await apiFetch<unknown>(`/admin/reviews/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      return null;
    },
    () => {
      const index = MOCK_ADMIN_REVIEWS.findIndex((item) => item.id === id);
      if (index === -1) {
        throw new ApiError(
          "We couldn't find that review. It may have already been removed.",
          404,
          { code: "REVIEW_NOT_FOUND" },
        );
      }
      MOCK_ADMIN_REVIEWS.splice(index, 1);
      return null;
    },
  );
}

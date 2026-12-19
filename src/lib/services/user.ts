"use client";

import { apiFetch, ApiError, isMockableApiError } from "@/lib/api";
import {
  MOCK_ORDERS,
  MOCK_REVIEWS,
  MOCK_USER_PROFILE,
  MOCK_USER_STATS,
  MOCK_WISHLIST,
} from "@/lib/mock/user";
import type {
  Order,
  OrderStatus,
  PaginatedOrders,
  PaginationMeta,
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

/**
 * TEMPORARY PREVIEW FALLBACKS
 * TODO: Remove the mock fallbacks from each service once the backend endpoints
 * are live. Every fallback returns `isMock: true` so pages can label preview
 * data and so it is obvious in code and UI which values are not live yet.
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

function normalizeReview(
  review: UserReview,
  index: number,
): UserReview {
  return {
    ...review,
    id: review.id ?? `review_${index}`,
    rating: Math.max(1, Math.min(5, Number(review.rating) || 1)),
    comment: review.comment ?? "",
    createdAt: review.createdAt ?? new Date(0).toISOString(),
    listing: {
      id: review.listing?.id ?? `listing_${index}`,
      title: review.listing?.title ?? "Listing",
      price: Number(review.listing?.price) || 0,
      image: review.listing?.image ?? "",
      category: review.listing?.category,
      condition: review.listing?.condition,
    },
  };
}

function normalizeReviewsPayload(
  payload: UserReview[] | { data?: UserReview[]; reviews?: UserReview[] } | null,
): UserReview[] {
  if (Array.isArray(payload)) return payload.map(normalizeReview);
  const list = payload?.data ?? payload?.reviews ?? [];
  return Array.isArray(list) ? list.map(normalizeReview) : [];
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
  search?: string;
};

export async function getUserStats(): Promise<
  ServiceResult<UserDashboardStats>
> {
  return withMock(
    async () => {
      const raw = await apiFetch<UserDashboardStats>("/stats/user");
      return {
        totalOrders: Number(raw?.totalOrders) || 0,
        totalSpent: Number(raw?.totalSpent) || 0,
        wishlistCount: Number(raw?.wishlistCount) || 0,
        recentOrders: Array.isArray(raw?.recentOrders) ? raw.recentOrders : [],
        recentReviews: normalizeReviewsPayload(raw?.recentReviews ?? []),
        monthlySpending: Array.isArray(raw?.monthlySpending)
          ? raw.monthlySpending
          : [],
      };
    },
    () => clone(MOCK_USER_STATS),
  );
}

export async function getMyOrders({
  page = 1,
  limit = 6,
  status = "all",
  search = "",
}: MyOrdersQuery = {}): Promise<ServiceResult<PaginatedOrders>> {
  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("limit", String(limit));
  if (status !== "all") query.set("status", status);
  if (search.trim()) query.set("search", search.trim());

  return withMock(
    async () => {
      const raw = await apiFetch<PaginatedOrders | Order[]>(
        `/orders/my?${query.toString()}`,
      );

      if (Array.isArray(raw)) {
        return {
          data: raw,
          pagination: buildPagination(undefined, page, limit, raw.length),
        };
      }

      const list = Array.isArray(raw?.data) ? raw.data : [];
      return {
        data: list,
        pagination: buildPagination(raw?.pagination, page, limit, list.length),
      };
    },
    () => {
      const needle = search.trim().toLowerCase();
      const filtered = MOCK_ORDERS.filter((order) => {
        if (status !== "all" && order.orderStatus !== status) return false;
        if (!needle) return true;

        const haystack = [
          order.id,
          order.orderNumber ?? "",
          order.listing.title,
          order.listing.category ?? "",
          order.seller?.businessName ?? "",
          order.seller?.name ?? "",
        ]
          .join(" ")
          .toLowerCase();

        return haystack.includes(needle);
      });

      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const safePage = Math.min(Math.max(1, page), totalPages);
      const start = (safePage - 1) * limit;

      return {
        data: clone(filtered.slice(start, start + limit)),
        pagination: {
          page: safePage,
          limit,
          total,
          totalPages,
          hasNextPage: safePage < totalPages,
          hasPrevPage: safePage > 1,
        },
      };
    },
  );
}

export async function getOrderById(
  id: string,
): Promise<ServiceResult<Order>> {
  try {
    const data = await apiFetch<Order>(`/orders/${encodeURIComponent(id)}`);
    return { data, isMock: false };
  } catch (error) {
    if (!isMockableApiError(error)) throw error;

    const mock = MOCK_ORDERS.find((order) => order.id === id);
    if (!mock) {
      throw new ApiError(
        "We couldn't find that order. It may have been removed.",
        404,
        { code: "ORDER_NOT_FOUND" },
      );
    }

    return { data: clone(mock), isMock: true };
  }
}

export async function markOrderDelivered(
  id: string,
): Promise<ServiceResult<Order | null>> {
  return withMock(
    async () =>
      (await apiFetch<Order | null>(
        `/orders/${encodeURIComponent(id)}/deliver`,
        { method: "PATCH" },
      )) ?? null,
    () => {
      const mock = MOCK_ORDERS.find((order) => order.id === id);
      if (!mock) return null;
      return {
        ...clone(mock),
        orderStatus: "delivered",
        deliveredAt: new Date().toISOString(),
      };
    },
  );
}

export async function getMyReviews(): Promise<
  ServiceResult<UserReview[]>
> {
  return withMock(
    async () => {
      const raw = await apiFetch<
        UserReview[] | { data?: UserReview[]; reviews?: UserReview[] }
      >("/reviews/my");
      return normalizeReviewsPayload(raw);
    },
    () => clone(MOCK_REVIEWS),
  );
}

export async function submitReview(
  input: SubmitReviewInput,
): Promise<ServiceResult<UserReview>> {
  return withMock(
    async () => {
      const raw = normalizeReview(
        await apiFetch<UserReview>("/reviews", {
          method: "POST",
          body: input,
        }),
        0,
      );
      return {
        ...raw,
        orderId: raw.orderId ?? input.orderId,
        rating: raw.rating || input.rating,
        comment: raw.comment || input.comment,
      };
    },
    () => {
      const order = MOCK_ORDERS.find((item) => item.id === input.orderId);
      return {
        id: `rev_mock_${Date.now()}`,
        orderId: input.orderId,
        listing: order
          ? clone(order.listing)
          : {
              id: "lst_unknown",
              title: "Pre-loved find",
              price: 0,
              image: "",
            },
        rating: input.rating,
        comment: input.comment,
        createdAt: new Date().toISOString(),
      };
    },
  );
}

export async function getMyProfile(
  fallbackProfile?: Partial<UserProfile>,
): Promise<ServiceResult<UserProfile>> {
  return withMock(
    async () => {
      const data = await apiFetch<UserProfile>("/users/me");
      return {
        ...(fallbackProfile ?? {}),
        ...data,
        name: data?.name ?? fallbackProfile?.name ?? "",
        email: data?.email ?? fallbackProfile?.email ?? "",
      };
    },
    () => ({
      ...clone(MOCK_USER_PROFILE),
      ...(fallbackProfile ?? {}),
    }),
  );
}

export async function updateMyProfile(
  input: UpdateProfileInput,
): Promise<ServiceResult<void>> {
  return withMock(
    async () => {
      await apiFetch<unknown>("/users/me", {
        method: "PATCH",
        body: {
          name: input.name,
          image: input.image,
          phone: input.phone ?? "",
          address: input.address ?? "",
        },
      });
      return undefined;
    },
    () => undefined,
  );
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
  return withMock(
    async () => {
      const raw = await apiFetch<
        WishlistItem[] | { data?: WishlistItem[]; listings?: WishlistItem[] }
      >("/users/me/wishlist");
      if (Array.isArray(raw)) return raw;
      if (Array.isArray(raw?.listings)) return raw.listings;
      if (Array.isArray(raw?.data)) return raw.data;
      return [];
    },
    () => clone(MOCK_WISHLIST),
  );
}

export async function toggleWishlist(
  listingId: string,
): Promise<ServiceResult<void>> {
  return withMock(
    async () => {
      await apiFetch<unknown>(
        `/users/wishlist/${encodeURIComponent(listingId)}`,
        { method: "PATCH" },
      );
      return undefined;
    },
    () => undefined,
  );
}

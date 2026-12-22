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

export type AdminRole = "user" | "seller" | "admin";

export type AdminSellerStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export type AdminListingSort =
  | "newest"
  | "oldest"
  | "price-high"
  | "price-low"
  | "title";

export type AdminListingItemStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "active";

export type AdminListingSortOrder =
  | "newest"
  | "oldest"
  | "price_asc"
  | "price_desc"
  | "popular";

export type AdminListingItem = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: string;
  location: string;
  categoryName: string;
  sellerName: string;
  sellerEmail: string;
  status: AdminListingItemStatus;
  isFeatured: boolean;
  views: number;
  rejectionReason?: string;
  createdAt: string;
};

export type AdminListingCategory = {
  _id: string;
  name: string;
};

export type AdminListingItemsQuery = {
  search?: string;
  status?: AdminListingItemStatus | "all";
  category?: string;
  featured?: boolean;
  sort?: AdminListingSortOrder;
  page?: number;
  limit?: number;
};

export type PaginatedAdminListingItems = {
  data: AdminListingItem[];
  pagination: PaginationMeta;
};

export type AdminListing = {
  id: string;
  title: string;
  price: number;
  image: string;
  category: string;
  condition?: string;
  location?: string;
  status: ListingStatus;
  featured: boolean;
  seller: OrderParty;
  createdAt: string;
  views?: number;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: AdminRole;
  isBanned: boolean;
  sellerStatus?: AdminSellerStatus | null;
  joinedAt: string;
  phone?: string;
  address?: string;
  orderCount?: number;
  totalSpent?: number;
  orders?: AdminOrder[];
};

export type AdminUserOrder = {
  id: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  listingTitle: string;
  listingImage?: string;
};

export type AdminUserDetail = {
  user: AdminUser;
  orders: AdminUserOrder[];
};

export type AdminSeller = {
  id: string;
  userId?: string;
  name: string;
  businessName: string;
  businessDescription: string;
  email: string;
  phone?: string;
  image?: string | null;
  documentUrl: string;
  status: AdminSellerStatus;
  rejectionReason?: string | null;
  submittedAt: string;
  approvedAt?: string | null;
  suspendedAt?: string | null;
  listingCount: number;
  sales: number;
  revenue: number;
  listings: AdminListing[];
  recentSales: AdminOrder[];
};

export type AdminCategory = {
  id: string;
  name: string;
  description: string;
  image?: string | null;
  isActive: boolean;
  listingCount: number;
  createdAt: string;
  updatedAt?: string;
};

export type AdminCategoryInput = {
  name: string;
  description: string;
  image?: string | null;
  isActive: boolean;
};

export type AdminCategoryUpdateInput = Partial<AdminCategoryInput>;

export type AdminOrder = {
  id: string;
  orderNumber?: string;
  buyer: OrderParty;
  seller: OrderParty;
  listing: ListingSummary;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  orderStatus: OrderStatus;
  refundRequested: boolean;
  refundReason?: string | null;
  refundedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  deliveryAddress?: string;
  shippingAddress?: OrderShippingAddress;
  timeline?: OrderTimelineEvent[];
};

export type AdminOrderDetail = AdminOrder & {
  payments: OrderPayment[];
};

export type AdminTransactionStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export type AdminTransaction = {
  id: string;
  orderId: string;
  orderNumber?: string;
  buyer: OrderParty;
  seller: OrderParty;
  amount: number;
  method: string;
  status: AdminTransactionStatus;
  createdAt: string;
  listingTitle?: string;
};

export type PaginatedAdminTransactions = {
  data: AdminTransaction[];
  pagination: PaginationMeta;
};

export type AdminTransactionsQuery = {
  page?: number;
  limit?: number;
  status?: AdminTransactionStatus | "all";
};

export type AdminReview = {
  id: string;
  orderId?: string;
  reviewer: OrderParty;
  seller: OrderParty;
  listing: ListingSummary;
  rating: number;
  comment: string;
  createdAt: string;
  flagged?: boolean;
};

export type AdminMonthlyCount = {
  month: string;
  count: number;
};

export type AdminMonthlyRevenue = {
  month: string;
  amount: number;
};

export type AdminApplicationTrend = {
  month: string;
  applications: number;
  approved: number;
};

export type AdminMonthlyStat = {
  month: string;
  listings: number;
  orders: number;
  revenue: number;
};

export type AdminStats = {
  totalUsers: number;
  totalSellers: {
    pending: number;
    approved: number;
  };
  listings: {
    active: number;
    pending: number;
    sold: number;
    rejected: number;
    total: number;
  };
  totalOrders: number;
  totalRevenue: number;
  monthly: AdminMonthlyStat[];
  topCategories: Array<{ name: string; count: number }>;
  pendingSellerApplications: number;
  applicationTrend: AdminApplicationTrend[];
};

export type PaginatedAdminUsers = {
  data: AdminUser[];
  pagination: PaginationMeta;
};

export type PaginatedAdminListings = {
  data: AdminListing[];
  pagination: PaginationMeta;
};

export type PaginatedAdminOrders = {
  data: AdminOrder[];
  pagination: PaginationMeta;
};

export type PaginatedAdminReviews = {
  data: AdminReview[];
  pagination: PaginationMeta;
};

export type AdminReviewsQuery = {
  rating?: number | "all";
  page?: number;
  limit?: number;
};

export type AdminUsersQuery = {
  search?: string;
  role?: AdminRole | "all";
  banned?: boolean;
  page?: number;
  limit?: number;
};

export type AdminSellersQuery = {
  status?: AdminSellerStatus | "all";
};

export type AdminListingsQuery = {
  search?: string;
  status?: ListingStatus | "all";
  category?: string;
  sort?: AdminListingSort;
  page?: number;
  limit?: number;
};

export type AdminOrdersQuery = {
  search?: string;
  status?: OrderStatus | "all";
  paymentStatus?: PaymentStatus | "all";
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
};

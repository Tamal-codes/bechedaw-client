export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export type ListingStatus =
  | "active"
  | "pending"
  | "sold"
  | "rejected"
  | "draft"
  | "inactive";

export type ListingSummary = {
  id: string;
  title: string;
  price: number;
  image: string;
  category?: string;
  condition?: string;
  location?: string;
  sellerName?: string;
  status?: ListingStatus;
};

export type OrderParty = {
  id?: string;
  name: string;
  email?: string;
  phone?: string;
  businessName?: string;
  avatar?: string | null;
};

export type OrderPayment = {
  transactionId: string;
  method: string;
  status: string;
  amount: number;
  createdAt?: string | null;
};

export type OrderShippingAddress = {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
};

export type OrderTimelineEvent = {
  status: OrderStatus;
  label?: string;
  description?: string;
  timestamp?: string | null;
};

export type UserReview = {
  id: string;
  orderId?: string;
  listing: ListingSummary;
  sellerName?: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type Order = {
  id: string;
  orderNumber?: string;
  listing: ListingSummary;
  quantity?: number;
  unitPrice?: number;
  subtotal?: number;
  shippingFee?: number;
  discount?: number;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  orderStatus: OrderStatus;
  createdAt: string;
  updatedAt?: string;
  deliveredAt?: string | null;
  seller?: OrderParty;
  buyer?: OrderParty;
  deliveryAddress?: string;
  shippingAddress?: OrderShippingAddress;
  buyerNote?: string;
  timeline?: OrderTimelineEvent[];
  payments?: OrderPayment[];
  isReviewed?: boolean;
  review?: UserReview | null;
};

export type MonthlySpending = {
  month: string;
  amount: number;
};

export type UserDashboardStats = {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
  recentOrders: Order[];
  recentReviews: UserReview[];
  monthlySpending: MonthlySpending[];
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
};

export type PaginatedOrders = {
  data: Order[];
  pagination: PaginationMeta;
};

export type WishlistItem = ListingSummary & {
  _id?: string;
  description?: string;
  images?: string[];
  views?: number;
  createdAt?: string;
  categoryName?: string;
  savedAt?: string;
};

export type UserProfile = {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string;
  address?: string;
  role?: string;
  sellerStatus?: string | null;
  businessName?: string;
  businessDescription?: string;
  createdAt?: string;
};

export type UpdateProfileInput = {
  name: string;
  image?: string;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
};

export type SellerApplicationStatus = "pending" | "approved" | "rejected";

export type SellerApplication = {
  _id: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerApplicationStatus;
  rejectionReason?: string | null;
  createdAt: string;
};

export type SellerApplicationInput = {
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
};

export type SubmitReviewInput = {
  orderId: string;
  rating: number;
  comment: string;
};

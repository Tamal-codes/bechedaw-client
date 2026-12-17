/**
 * MOCK DATA — preview only.
 *
 * TODO: Remove this folder (or these exports) once the Bechedaw API endpoints
 * are live. Services in `src/lib/services/user.ts` fall back to these values
 * only when the API is unreachable or an endpoint doesn't exist yet.
 */

import type {
  ListingSummary,
  MonthlySpending,
  Order,
  OrderStatus,
  OrderTimelineEvent,
  UserDashboardStats,
  UserProfile,
  UserReview,
  WishlistItem,
} from "@/lib/types/user";

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const LISTINGS = {
  headphones: {
    id: "lst_201",
    title: "Sony WH-1000XM4 Wireless Headphones",
    price: 18500,
    image: img("photo-1505740420928-5e560c06d30e"),
    category: "Electronics",
    condition: "Like new",
    location: "Dhanmondi, Dhaka",
    status: "active",
  },
  desk: {
    id: "lst_202",
    title: "Mid-Century Oak Study Desk",
    price: 12500,
    image: img("photo-1518455027359-f3f8164ba6bd"),
    category: "Furniture",
    condition: "Good",
    location: "Gulshan, Dhaka",
    status: "active",
  },
  camera: {
    id: "lst_203",
    title: "Canon EOS 200D DSLR Camera",
    price: 32000,
    image: img("photo-1516035069371-29a1b244cc32"),
    category: "Electronics",
    condition: "Good",
    location: "Banani, Dhaka",
    status: "active",
  },
  phone: {
    id: "lst_204",
    title: "iPhone 13 128GB — Midnight",
    price: 54000,
    image: img("photo-1511707171634-5f897ff02aa9"),
    category: "Electronics",
    condition: "Like new",
    location: "Uttara, Dhaka",
    status: "active",
  },
  jacket: {
    id: "lst_205",
    title: "Vintage Denim Jacket",
    price: 1800,
    image: img("photo-1542272604-787c3835535d"),
    category: "Fashion",
    condition: "Good",
    location: "Mohammadpur, Dhaka",
    status: "active",
  },
  bicycle: {
    id: "lst_206",
    title: "Trek FX 2 Hybrid Bicycle",
    price: 27500,
    image: img("photo-1485965120184-e220f721d03e"),
    category: "Vehicles",
    condition: "Good",
    location: "Bashundhara, Dhaka",
    status: "active",
  },
  kindle: {
    id: "lst_207",
    title: "Kindle Paperwhite (11th Gen)",
    price: 9800,
    image: img("photo-1544947950-fa07a98d237f"),
    category: "Electronics",
    condition: "Like new",
    location: "Mirpur, Dhaka",
    status: "active",
  },
  chair: {
    id: "lst_208",
    title: "Ergonomic Mesh Office Chair",
    price: 7600,
    image: img("photo-1580480055273-228ff5388ef8"),
    category: "Furniture",
    condition: "Good",
    location: "Tejgaon, Dhaka",
    status: "active",
  },
  console: {
    id: "lst_209",
    title: "Nintendo Switch OLED — White",
    price: 29000,
    image: img("photo-1578303512597-81e6cc155b3e"),
    category: "Electronics",
    condition: "Like new",
    location: "Uttara, Dhaka",
    status: "active",
  },
  speaker: {
    id: "lst_210",
    title: "Marshall Emberton Bluetooth Speaker",
    price: 11200,
    image: img("photo-1608043152269-423dbba4e7e1"),
    category: "Electronics",
    condition: "Good",
    location: "Dhanmondi, Dhaka",
    status: "active",
  },
  books: {
    id: "lst_211",
    title: "Classic Literature Book Bundle",
    price: 2400,
    image: img("photo-1512820790803-83ca734da794"),
    category: "Books",
    condition: "Good",
    location: "Dhanmondi, Dhaka",
    status: "active",
  },
  lamp: {
    id: "lst_212",
    title: "Minimal Brass Reading Lamp",
    price: 3200,
    image: img("photo-1507473885765-e6ed057f782c"),
    category: "Home & Living",
    condition: "Like new",
    location: "Gulshan, Dhaka",
    status: "active",
  },
} satisfies Record<string, ListingSummary>;

function buildTimeline(
  status: OrderStatus,
  createdAt: string,
  dates: Partial<Record<OrderStatus, string>> = {},
): OrderTimelineEvent[] {
  if (status === "cancelled") {
    return [
      { status: "pending", timestamp: createdAt },
      {
        status: "cancelled",
        timestamp: dates.cancelled ?? createdAt,
        description: "The order was cancelled and any payment was refunded.",
      },
    ];
  }

  const order: Array<Exclude<OrderStatus, "cancelled">> = [
    "pending",
    "confirmed",
    "shipped",
    "delivered",
  ];
  const lastIndex = order.indexOf(status);

  return order.slice(0, lastIndex + 1).map((step) => ({
    status: step,
    timestamp: step === "pending" ? createdAt : (dates[step] ?? null),
  }));
}

const ADDRESS = "House 14, Road 7, Dhanmondi, Dhaka 1209";

export const MOCK_ORDERS: Order[] = [
  {
    id: "ord_1049",
    orderNumber: "BC-1049",
    listing: LISTINGS.jacket,
    quantity: 1,
    unitPrice: 1800,
    subtotal: 1800,
    shippingFee: 100,
    amount: 1900,
    paymentStatus: "pending",
    paymentMethod: "bKash",
    orderStatus: "pending",
    createdAt: "2026-12-16T08:40:00.000Z",
    seller: {
      id: "sel_305",
      name: "Maliha Karim",
      businessName: "Rewind Wardrobe",
      email: "rewind@example.com",
      phone: "+8801711000333",
    },
    deliveryAddress: ADDRESS,
    timeline: buildTimeline("pending", "2026-12-16T08:40:00.000Z"),
  },
  {
    id: "ord_1046",
    orderNumber: "BC-1046",
    listing: LISTINGS.phone,
    quantity: 1,
    unitPrice: 54000,
    subtotal: 54000,
    shippingFee: 0,
    amount: 54000,
    paymentStatus: "paid",
    paymentMethod: "Card",
    orderStatus: "confirmed",
    createdAt: "2026-12-15T12:10:00.000Z",
    seller: {
      id: "sel_302",
      name: "Sabbir Hossain",
      businessName: "Sabbir Mobile Hub",
      email: "sabbir.mobile@example.com",
      phone: "+8801711000222",
    },
    deliveryAddress: ADDRESS,
    timeline: buildTimeline("confirmed", "2026-12-15T12:10:00.000Z", {
      confirmed: "2026-12-15T14:25:00.000Z",
    }),
  },
  {
    id: "ord_1048",
    orderNumber: "BC-1048",
    listing: LISTINGS.headphones,
    quantity: 1,
    unitPrice: 18500,
    subtotal: 18500,
    shippingFee: 120,
    amount: 18620,
    paymentStatus: "paid",
    paymentMethod: "bKash",
    orderStatus: "shipped",
    createdAt: "2026-12-14T10:20:00.000Z",
    seller: {
      id: "sel_301",
      name: "Rafiq Hasan",
      businessName: "Rafiq Gadgets",
      email: "rafiq.gadgets@example.com",
      phone: "+8801711000111",
    },
    deliveryAddress: ADDRESS,
    timeline: buildTimeline("shipped", "2026-12-14T10:20:00.000Z", {
      confirmed: "2026-12-14T15:05:00.000Z",
      shipped: "2026-12-15T09:30:00.000Z",
    }),
    isReviewed: false,
  },
  {
    id: "ord_1041",
    orderNumber: "BC-1041",
    listing: LISTINGS.camera,
    quantity: 1,
    unitPrice: 32000,
    subtotal: 32000,
    shippingFee: 150,
    amount: 32150,
    paymentStatus: "paid",
    paymentMethod: "Nagad",
    orderStatus: "delivered",
    createdAt: "2026-12-12T09:15:00.000Z",
    deliveredAt: "2026-12-13T16:40:00.000Z",
    seller: {
      id: "sel_303",
      name: "Tanvir Ahmed",
      businessName: "Lens & Light BD",
      email: "lenslight@example.com",
      phone: "+8801711000444",
    },
    deliveryAddress: ADDRESS,
    timeline: buildTimeline("delivered", "2026-12-12T09:15:00.000Z", {
      confirmed: "2026-12-12T11:00:00.000Z",
      shipped: "2026-12-12T18:10:00.000Z",
      delivered: "2026-12-13T16:40:00.000Z",
    }),
    isReviewed: false,
  },
  {
    id: "ord_1035",
    orderNumber: "BC-1035",
    listing: LISTINGS.console,
    quantity: 1,
    unitPrice: 29000,
    subtotal: 29000,
    shippingFee: 0,
    amount: 29000,
    paymentStatus: "paid",
    paymentMethod: "Card",
    orderStatus: "delivered",
    createdAt: "2026-12-09T14:30:00.000Z",
    deliveredAt: "2026-12-11T13:05:00.000Z",
    seller: {
      id: "sel_302",
      name: "Sabbir Hossain",
      businessName: "Sabbir Mobile Hub",
      email: "sabbir.mobile@example.com",
      phone: "+8801711000222",
    },
    deliveryAddress: ADDRESS,
    timeline: buildTimeline("delivered", "2026-12-09T14:30:00.000Z", {
      confirmed: "2026-12-09T16:00:00.000Z",
      shipped: "2026-12-10T10:15:00.000Z",
      delivered: "2026-12-11T13:05:00.000Z",
    }),
    isReviewed: false,
  },
  {
    id: "ord_1029",
    orderNumber: "BC-1029",
    listing: LISTINGS.desk,
    quantity: 1,
    unitPrice: 12500,
    subtotal: 12500,
    shippingFee: 300,
    amount: 12800,
    paymentStatus: "paid",
    paymentMethod: "bKash",
    orderStatus: "delivered",
    createdAt: "2026-12-07T11:05:00.000Z",
    deliveredAt: "2026-12-10T17:20:00.000Z",
    seller: {
      id: "sel_304",
      name: "Nusrat Jahan",
      businessName: "Nusrat Home Studio",
      email: "nusrat.home@example.com",
      phone: "+8801711000555",
    },
    deliveryAddress: ADDRESS,
    timeline: buildTimeline("delivered", "2026-12-07T11:05:00.000Z", {
      confirmed: "2026-12-07T13:40:00.000Z",
      shipped: "2026-12-09T08:55:00.000Z",
      delivered: "2026-12-10T17:20:00.000Z",
    }),
    isReviewed: true,
  },
  {
    id: "ord_1018",
    orderNumber: "BC-1018",
    listing: LISTINGS.bicycle,
    quantity: 1,
    unitPrice: 27500,
    subtotal: 27500,
    shippingFee: 500,
    amount: 28000,
    paymentStatus: "refunded",
    paymentMethod: "bKash",
    orderStatus: "cancelled",
    createdAt: "2026-12-03T09:45:00.000Z",
    seller: {
      id: "sel_306",
      name: "Arif Chowdhury",
      businessName: "Pedal Point Dhaka",
      email: "pedalpoint@example.com",
      phone: "+8801711000666",
    },
    deliveryAddress: ADDRESS,
    timeline: buildTimeline("cancelled", "2026-12-03T09:45:00.000Z", {
      cancelled: "2026-12-04T10:10:00.000Z",
    }),
  },
  {
    id: "ord_1012",
    orderNumber: "BC-1012",
    listing: LISTINGS.kindle,
    quantity: 1,
    unitPrice: 9800,
    subtotal: 9800,
    shippingFee: 0,
    amount: 9800,
    paymentStatus: "paid",
    paymentMethod: "Card",
    orderStatus: "delivered",
    createdAt: "2026-11-27T15:20:00.000Z",
    deliveredAt: "2026-11-29T12:15:00.000Z",
    seller: {
      id: "sel_307",
      name: "Farhana Islam",
      businessName: "Page Turner BD",
      email: "pageturner@example.com",
      phone: "+8801711000777",
    },
    deliveryAddress: ADDRESS,
    timeline: buildTimeline("delivered", "2026-11-27T15:20:00.000Z", {
      confirmed: "2026-11-27T16:05:00.000Z",
      shipped: "2026-11-28T10:40:00.000Z",
      delivered: "2026-11-29T12:15:00.000Z",
    }),
    isReviewed: true,
  },
  {
    id: "ord_1004",
    orderNumber: "BC-1004",
    listing: LISTINGS.chair,
    quantity: 1,
    unitPrice: 7600,
    subtotal: 7600,
    shippingFee: 200,
    amount: 7800,
    paymentStatus: "paid",
    paymentMethod: "Nagad",
    orderStatus: "delivered",
    createdAt: "2026-11-19T10:30:00.000Z",
    deliveredAt: "2026-11-21T14:50:00.000Z",
    seller: {
      id: "sel_308",
      name: "Imran Kabir",
      businessName: "DeskCraft",
      email: "deskcraft@example.com",
      phone: "+8801711000888",
    },
    deliveryAddress: ADDRESS,
    timeline: buildTimeline("delivered", "2026-11-19T10:30:00.000Z", {
      confirmed: "2026-11-19T12:00:00.000Z",
      shipped: "2026-11-20T09:10:00.000Z",
      delivered: "2026-11-21T14:50:00.000Z",
    }),
    isReviewed: true,
  },
];

export const MOCK_REVIEWS: UserReview[] = [
  {
    id: "rev_301",
    orderId: "ord_1029",
    listing: LISTINGS.desk,
    rating: 5,
    comment:
      "The desk arrived exactly as described and the seller packed it really carefully. It fits my study corner perfectly.",
    createdAt: "2026-12-11T09:15:00.000Z",
  },
  {
    id: "rev_302",
    orderId: "ord_1012",
    listing: LISTINGS.kindle,
    rating: 4,
    comment:
      "Battery health was great and the screen is flawless. Delivery took a day longer than expected, but worth it.",
    createdAt: "2026-11-30T18:20:00.000Z",
  },
  {
    id: "rev_303",
    orderId: "ord_1004",
    listing: LISTINGS.chair,
    rating: 5,
    comment:
      "Very comfortable for long work days and the seller answered all my questions before I ordered.",
    createdAt: "2026-11-23T11:45:00.000Z",
  },
];

const REVIEW_BY_ORDER = new Map(
  MOCK_REVIEWS.map((review) => [review.orderId, review]),
);

MOCK_ORDERS.forEach((order) => {
  const review = REVIEW_BY_ORDER.get(order.id);
  if (review) order.review = review;
});

export const MOCK_MONTHLY_SPENDING: MonthlySpending[] = [
  { month: "Jul", amount: 8200 },
  { month: "Aug", amount: 14500 },
  { month: "Sep", amount: 19800 },
  { month: "Oct", amount: 22600 },
  { month: "Nov", amount: 37400 },
  { month: "Dec", amount: 60900 },
];

export const MOCK_USER_STATS: UserDashboardStats = {
  totalOrders: MOCK_ORDERS.length,
  totalSpent: 163400,
  wishlistCount: 6,
  recentOrders: MOCK_ORDERS.slice(0, 4),
  recentReviews: MOCK_REVIEWS.slice(0, 3),
  monthlySpending: MOCK_MONTHLY_SPENDING,
};

export const MOCK_WISHLIST: WishlistItem[] = [
  {
    ...LISTINGS.speaker,
    savedAt: "2026-12-15T10:00:00.000Z",
  },
  {
    ...LISTINGS.lamp,
    savedAt: "2026-12-13T16:20:00.000Z",
  },
  {
    ...LISTINGS.books,
    savedAt: "2026-12-11T08:45:00.000Z",
  },
  {
    ...LISTINGS.headphones,
    savedAt: "2026-12-09T19:05:00.000Z",
  },
  {
    ...LISTINGS.jacket,
    savedAt: "2026-12-06T12:30:00.000Z",
  },
  {
    ...LISTINGS.bicycle,
    savedAt: "2026-12-02T15:10:00.000Z",
  },
];

export const MOCK_USER_PROFILE: UserProfile = {
  id: "mock_user",
  name: "Ayesha Rahman",
  email: "ayesha@example.com",
  image: null,
  phone: "+880 1712-345678",
  address: ADDRESS,
  role: "user",
  sellerStatus: null,
  createdAt: "2026-01-18T09:30:00.000Z",
};

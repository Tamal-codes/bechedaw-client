export type ListingCondition = "new" | "like-new" | "used" | "refurbished";

export type Listing = {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  condition: ListingCondition;
  location: string;
  categoryName?: string;
  isFeatured: boolean;
  views: number;
  createdAt: string;
};

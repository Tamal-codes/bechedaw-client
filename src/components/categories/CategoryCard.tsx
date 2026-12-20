"use client";

import { ArrowUpRight, Tag } from "lucide-react";
import Link from "next/link";
import ListingImage from "@/components/listings/ListingImage";
import { cn } from "@/lib/format";
import type { PublicCategory } from "@/lib/services/public";

type CategoryCardProps = {
  category: PublicCategory;
  className?: string;
};

export default function CategoryCard({
  category,
  className,
}: CategoryCardProps) {
  const description =
    category.description?.trim() || "Explore listings in this category.";
  const count = Number.isFinite(category.listingCount)
    ? category.listingCount
    : 0;

  return (
    <Link
      href={`/categories/${encodeURIComponent(category._id)}`}
      className={cn(
        "group block h-full rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-brand-100",
        className,
      )}
    >
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-36px_rgba(11,23,69,0.35)] transition duration-300 group-hover:-translate-y-1 group-hover:border-brand-200 group-hover:shadow-[0_28px_70px_-36px_rgba(11,23,69,0.45)]">
        <ListingImage
          src={category.image}
          alt={category.name}
          className="aspect-[16/10] w-full shrink-0"
          iconClassName="size-8"
        />

        <div className="flex flex-1 flex-col p-5">
          <h3 className="truncate text-base font-semibold tracking-[-0.02em] text-ink transition group-hover:text-brand-700">
            {category.name}
          </h3>
          <p className="mt-1.5 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
            {description}
          </p>

          <div className="mt-auto flex items-center justify-between gap-3 pt-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-100">
              <Tag className="size-3" aria-hidden="true" />
              {count.toLocaleString("en-US")}{" "}
              {count === 1 ? "listing" : "listings"}
            </span>
            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-slate-200 text-slate-500 transition group-hover:border-brand-200 group-hover:bg-brand-50 group-hover:text-brand-700">
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

export function CategoryCardSkeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_18px_50px_-36px_rgba(11,23,69,0.35)]",
        className,
      )}
    >
      <div className="aspect-[16/10] w-full shrink-0 animate-pulse bg-slate-100" />
      <div className="flex flex-1 flex-col p-5">
        <div className="h-5 w-32 animate-pulse rounded-md bg-slate-200/80" />
        <div className="mt-2.5 space-y-2">
          <div className="h-3.5 w-full animate-pulse rounded-full bg-slate-100" />
          <div className="h-3.5 w-2/3 animate-pulse rounded-full bg-slate-100" />
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="h-6 w-24 animate-pulse rounded-full bg-slate-100" />
          <div className="size-8 shrink-0 animate-pulse rounded-full bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

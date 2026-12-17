"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/format";

type PaginationProps = {
  page: number;
  totalPages: number;
  totalItems?: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  className?: string;
};

type PageItem = number | "start-ellipsis" | "end-ellipsis";

function getPageItems(current: number, total: number): PageItem[] {
  const pages = new Set<number>([1, total, current, current - 1, current + 1]);

  if (current <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }
  if (current >= total - 2) {
    pages.add(total - 1);
    pages.add(total - 2);
    pages.add(total - 3);
  }

  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);

  const items: PageItem[] = [];
  let previous = 0;

  for (const page of sorted) {
    if (page - previous > 1) {
      items.push(previous === 0 ? "start-ellipsis" : "end-ellipsis");
    }
    items.push(page);
    previous = page;
  }

  return items;
}

const PAGE_BUTTON_BASE =
  "grid h-9 min-w-9 place-items-center rounded-full px-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 disabled:pointer-events-none disabled:opacity-40";

export default function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  className,
}: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotalPages);
  const items = getPageItems(safePage, safeTotalPages);

  const rangeStart =
    typeof totalItems === "number" && typeof pageSize === "number" && totalItems > 0
      ? (safePage - 1) * pageSize + 1
      : null;
  const rangeEnd =
    typeof totalItems === "number" &&
    typeof pageSize === "number" &&
    rangeStart !== null
      ? Math.min(totalItems, safePage * pageSize)
      : null;

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <p className="text-xs text-slate-500">
        {rangeStart !== null && rangeEnd !== null && typeof totalItems === "number"
          ? `Showing ${rangeStart}–${rangeEnd} of ${totalItems}`
          : `Page ${safePage} of ${safeTotalPages}`}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Previous page"
          className={cn(
            PAGE_BUTTON_BASE,
            "border border-slate-200 bg-white px-3 text-slate-600 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700",
          )}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {items.map((item) =>
          typeof item === "number" ? (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-label={`Page ${item}`}
              aria-current={item === safePage ? "page" : undefined}
              className={cn(
                PAGE_BUTTON_BASE,
                item === safePage
                  ? "bg-brand-600 text-white shadow-md shadow-brand-600/20"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700",
              )}
            >
              {item}
            </button>
          ) : (
            <span
              key={item}
              aria-hidden="true"
              className="px-1 text-xs font-semibold text-slate-400"
            >
              …
            </span>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= safeTotalPages}
          aria-label="Next page"
          className={cn(
            PAGE_BUTTON_BASE,
            "w-auto border border-slate-200 bg-white px-3 text-slate-600 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700",
          )}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}

"use client";

import {
  ChevronDown,
  MapPin,
  PackageSearch,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import Modal from "@/components/dashboard/Modal";
import Pagination from "@/components/dashboard/Pagination";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import ListingCard from "@/components/listings/ListingCard";
import ListingCardSkeleton from "@/components/listings/ListingCardSkeleton";
import { cn } from "@/lib/format";
import {
  getPublicCategories,
  getPublicListings,
  LISTING_CONDITIONS,
  LISTING_PAGE_SIZE,
  LISTING_SORT_OPTIONS,
  type ListingSort,
  type PublicCategory,
  type PublicListingsResult,
} from "@/lib/services/public";

const SKELETON_COUNT = 6;
const DEBOUNCE_MS = 400;
const GRID_CLASS =
  "grid list-none grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3";

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-300 focus:ring-4 focus:ring-brand-100";

type CategoriesStatus = "loading" | "ready" | "error";

type DraftFilters = {
  search: string;
  minPrice: string;
  maxPrice: string;
  location: string;
};

type UrlFilters = DraftFilters & {
  category: string;
  condition: string;
  sort: ListingSort;
  page: number;
};

type BrowseState =
  | { status: "ready"; result: PublicListingsResult; key: string }
  | { status: "error"; message: string; key: string };

type ListingsBrowserProps = {
  lockedCategoryId?: string;
};

type BrowseFilterFieldsProps = {
  idPrefix: string;
  drafts: DraftFilters;
  onDraftChange: (field: keyof DraftFilters, value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  condition: string;
  onConditionChange: (value: string) => void;
  categories: PublicCategory[];
  categoriesStatus: CategoriesStatus;
  onRetryCategories: () => void;
  showCategory: boolean;
};

function parseUrlFilters(params: URLSearchParams): UrlFilters {
  const rawCondition = (params.get("condition") ?? "").trim();
  const condition = LISTING_CONDITIONS.some(
    (option) => option.value === rawCondition,
  )
    ? rawCondition
    : "";
  const rawSort = (params.get("sort") ?? "").trim();
  const sort = LISTING_SORT_OPTIONS.some((option) => option.value === rawSort)
    ? (rawSort as ListingSort)
    : "newest";
  const rawPage = Number(params.get("page") ?? "1");
  const page =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  return {
    search: (params.get("search") ?? "").trim(),
    category: (params.get("category") ?? "").trim(),
    minPrice: (params.get("minPrice") ?? "").trim(),
    maxPrice: (params.get("maxPrice") ?? "").trim(),
    condition,
    location: (params.get("location") ?? "").trim(),
    sort,
    page,
  };
}

function BrowseFilterFields({
  idPrefix,
  drafts,
  onDraftChange,
  category,
  onCategoryChange,
  condition,
  onConditionChange,
  categories,
  categoriesStatus,
  onRetryCategories,
  showCategory,
}: BrowseFilterFieldsProps) {
  const hasSelectedCategory =
    Boolean(category) && !categories.some((item) => item._id === category);

  return (
    <div className="space-y-5">
      <div>
        <label
          htmlFor={`${idPrefix}-search`}
          className="block text-xs font-semibold text-slate-600"
        >
          Search
        </label>
        <div className="relative mt-1.5">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id={`${idPrefix}-search`}
            type="search"
            value={drafts.search}
            onChange={(event) => onDraftChange("search", event.target.value)}
            placeholder="Title, brand or keyword…"
            className={cn(INPUT_CLASS, "pl-10")}
          />
        </div>
      </div>

      {showCategory ? (
        <div>
          <label
            htmlFor={`${idPrefix}-category`}
            className="block text-xs font-semibold text-slate-600"
          >
            Category
          </label>
          <div className="relative mt-1.5">
            <select
              id={`${idPrefix}-category`}
              value={category}
              onChange={(event) => onCategoryChange(event.target.value)}
              disabled={categoriesStatus === "loading"}
              className={cn(
                INPUT_CLASS,
                "appearance-none pr-9 font-medium disabled:cursor-wait disabled:bg-slate-50 disabled:text-slate-400",
              )}
            >
              <option value="">
                {categoriesStatus === "loading"
                  ? "Loading categories…"
                  : "All categories"}
              </option>
              {hasSelectedCategory ? (
                <option value={category}>{category}</option>
              ) : null}
              {categories.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>
          {categoriesStatus === "error" ? (
            <p className="mt-1.5 flex items-center justify-between gap-2 text-[11px] font-medium text-rose-600">
              We couldn&apos;t load categories.
              <button
                type="button"
                onClick={onRetryCategories}
                className="font-semibold underline underline-offset-2 hover:text-rose-700"
              >
                Retry
              </button>
            </p>
          ) : null}
        </div>
      ) : null}

      <div>
        <span className="block text-xs font-semibold text-slate-600">
          Price range (৳)
        </span>
        <div className="mt-1.5 grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor={`${idPrefix}-min-price`} className="sr-only">
              Minimum price
            </label>
            <input
              id={`${idPrefix}-min-price`}
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={drafts.minPrice}
              onChange={(event) =>
                onDraftChange("minPrice", event.target.value)
              }
              placeholder="Min"
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-max-price`} className="sr-only">
              Maximum price
            </label>
            <input
              id={`${idPrefix}-max-price`}
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={drafts.maxPrice}
              onChange={(event) =>
                onDraftChange("maxPrice", event.target.value)
              }
              placeholder="Max"
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold text-slate-600">
          Condition
        </span>
        <div
          className="mt-2 flex flex-wrap gap-2"
          role="group"
          aria-label="Condition"
        >
          {LISTING_CONDITIONS.map((option) => {
            const active = condition === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onConditionChange(active ? "" : option.value)
                }
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300",
                  active
                    ? "border-brand-600 bg-brand-600 text-white shadow-sm shadow-brand-600/20"
                    : "border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:bg-brand-50/60 hover:text-brand-700",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-location`}
          className="block text-xs font-semibold text-slate-600"
        >
          Location
        </label>
        <div className="relative mt-1.5">
          <MapPin
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id={`${idPrefix}-location`}
            type="text"
            value={drafts.location}
            onChange={(event) => onDraftChange("location", event.target.value)}
            placeholder="e.g. Dhaka"
            className={cn(INPUT_CLASS, "pl-10")}
          />
        </div>
      </div>
    </div>
  );
}

export default function ListingsBrowser({
  lockedCategoryId,
}: ListingsBrowserProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlFilters = useMemo(
    () => parseUrlFilters(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );

  const [drafts, setDrafts] = useState<DraftFilters>(() => ({
    search: urlFilters.search,
    minPrice: urlFilters.minPrice,
    maxPrice: urlFilters.maxPrice,
    location: urlFilters.location,
  }));
  const [syncedUrl, setSyncedUrl] = useState<DraftFilters>(() => ({
    search: urlFilters.search,
    minPrice: urlFilters.minPrice,
    maxPrice: urlFilters.maxPrice,
    location: urlFilters.location,
  }));

  // Keep text inputs in sync when the URL changes from history, chips or reset.
  if (
    syncedUrl.search !== urlFilters.search ||
    syncedUrl.minPrice !== urlFilters.minPrice ||
    syncedUrl.maxPrice !== urlFilters.maxPrice ||
    syncedUrl.location !== urlFilters.location
  ) {
    const nextSynced: DraftFilters = {
      search: urlFilters.search,
      minPrice: urlFilters.minPrice,
      maxPrice: urlFilters.maxPrice,
      location: urlFilters.location,
    };

    setDrafts((prev) => ({
      search:
        syncedUrl.search !== nextSynced.search
          ? nextSynced.search
          : prev.search,
      minPrice:
        syncedUrl.minPrice !== nextSynced.minPrice
          ? nextSynced.minPrice
          : prev.minPrice,
      maxPrice:
        syncedUrl.maxPrice !== nextSynced.maxPrice
          ? nextSynced.maxPrice
          : prev.maxPrice,
      location:
        syncedUrl.location !== nextSynced.location
          ? nextSynced.location
          : prev.location,
    }));
    setSyncedUrl(nextSynced);
  }

  const updateDraft = useCallback(
    (field: keyof DraftFilters, value: string) => {
      setDrafts((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value },
      );
    },
    [],
  );

  const navigate = useCallback(
    (patch: Partial<UrlFilters>, mode: "push" | "replace" = "replace") => {
      const merged: UrlFilters = {
        search: drafts.search.trim(),
        minPrice: drafts.minPrice.trim(),
        maxPrice: drafts.maxPrice.trim(),
        location: drafts.location.trim(),
        category: lockedCategoryId ? "" : urlFilters.category,
        condition: urlFilters.condition,
        sort: urlFilters.sort,
        page: 1,
        ...patch,
      };

      const params = new URLSearchParams();
      if (merged.search) params.set("search", merged.search);
      if (!lockedCategoryId && merged.category) {
        params.set("category", merged.category);
      }
      if (merged.minPrice) params.set("minPrice", merged.minPrice);
      if (merged.maxPrice) params.set("maxPrice", merged.maxPrice);
      if (merged.condition) params.set("condition", merged.condition);
      if (merged.location) params.set("location", merged.location);
      if (merged.sort !== "newest") params.set("sort", merged.sort);
      if (merged.page > 1) params.set("page", String(merged.page));

      const queryString = params.toString();
      const href = queryString ? `${pathname}?${queryString}` : pathname;

      if (mode === "push") {
        router.push(href, { scroll: false });
      } else {
        router.replace(href, { scroll: false });
      }
    },
    [
      drafts.search,
      drafts.minPrice,
      drafts.maxPrice,
      drafts.location,
      lockedCategoryId,
      urlFilters.category,
      urlFilters.condition,
      urlFilters.sort,
      pathname,
      router,
    ],
  );

  // Debounce typed filters before updating the URL.
  useEffect(() => {
    const next = {
      search: drafts.search.trim(),
      minPrice: drafts.minPrice.trim(),
      maxPrice: drafts.maxPrice.trim(),
      location: drafts.location.trim(),
    };
    const changed =
      next.search !== urlFilters.search ||
      next.minPrice !== urlFilters.minPrice ||
      next.maxPrice !== urlFilters.maxPrice ||
      next.location !== urlFilters.location;

    if (!changed) return;

    const timer = window.setTimeout(() => {
      navigate({ ...next, page: 1 });
    }, DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [
    drafts,
    urlFilters.search,
    urlFilters.minPrice,
    urlFilters.maxPrice,
    urlFilters.location,
    navigate,
  ]);

  const urlSearch = urlFilters.search;
  const urlMinPrice = urlFilters.minPrice;
  const urlMaxPrice = urlFilters.maxPrice;
  const urlCondition = urlFilters.condition;
  const urlLocation = urlFilters.location;
  const urlSort = urlFilters.sort;
  const urlPage = urlFilters.page;
  const effectiveCategory =
    lockedCategoryId?.trim() || urlFilters.category;
  const effectiveSort = urlSort;
  const effectivePage = urlPage;

  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<BrowseState | null>(null);

  const requestKey = [
    urlSearch,
    effectiveCategory,
    urlMinPrice,
    urlMaxPrice,
    urlCondition,
    urlLocation,
    effectiveSort,
    String(effectivePage),
    String(reloadKey),
  ].join("|");

  useEffect(() => {
    let cancelled = false;

    getPublicListings({
      search: urlSearch,
      category: effectiveCategory,
      minPrice: urlMinPrice,
      maxPrice: urlMaxPrice,
      condition: urlCondition,
      location: urlLocation,
      sort: effectiveSort,
      page: effectivePage,
      limit: LISTING_PAGE_SIZE,
    })
      .then((result) => {
        if (cancelled) return;
        setState({ status: "ready", result, key: requestKey });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          status: "error",
          key: requestKey,
          message:
            error instanceof Error && error.message
              ? error.message
              : "We couldn't load listings right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [
    urlSearch,
    effectiveCategory,
    urlMinPrice,
    urlMaxPrice,
    urlCondition,
    urlLocation,
    effectiveSort,
    effectivePage,
    reloadKey,
    requestKey,
  ]);

  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [categoriesStatus, setCategoriesStatus] =
    useState<CategoriesStatus>("loading");
  const [categoriesReloadKey, setCategoriesReloadKey] = useState(0);

  useEffect(() => {
    if (lockedCategoryId) return;

    let cancelled = false;

    getPublicCategories()
      .then((items) => {
        if (cancelled) return;
        setCategories(items);
        setCategoriesStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setCategoriesStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [lockedCategoryId, categoriesReloadKey]);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  function handleRetry() {
    setReloadKey((value) => value + 1);
  }

  function handlePageChange(nextPage: number) {
    if (nextPage < 1) return;
    navigate({ page: nextPage }, "push");
    window.requestAnimationFrame(() => {
      document
        .getElementById("browse-results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function handleCategoryChange(value: string) {
    navigate({ category: value, page: 1 });
  }

  function handleConditionChange(value: string) {
    navigate({ condition: value, page: 1 });
  }

  function handleSortChange(value: string) {
    if (!LISTING_SORT_OPTIONS.some((option) => option.value === value)) return;
    navigate({ sort: value as ListingSort, page: 1 });
  }

  function resetFilters() {
    setDrafts({ search: "", minPrice: "", maxPrice: "", location: "" });
    navigate({
      search: "",
      category: "",
      minPrice: "",
      maxPrice: "",
      condition: "",
      location: "",
      sort: "newest",
      page: 1,
    });
  }

  const categoryLabel =
    categories.find((item) => item._id === urlFilters.category)?.name ||
    urlFilters.category;
  const conditionLabel =
    LISTING_CONDITIONS.find((item) => item.value === urlCondition)?.label ||
    urlCondition;

  const activeChips: Array<{
    key: string;
    label: string;
    onRemove: () => void;
  }> = [];

  if (urlSearch) {
    activeChips.push({
      key: "search",
      label: `Search: “${urlSearch}”`,
      onRemove: () => {
        updateDraft("search", "");
        navigate({ search: "", page: 1 });
      },
    });
  }
  if (!lockedCategoryId && urlFilters.category) {
    activeChips.push({
      key: "category",
      label: `Category: ${categoryLabel}`,
      onRemove: () => navigate({ category: "", page: 1 }),
    });
  }
  if (urlMinPrice) {
    activeChips.push({
      key: "minPrice",
      label: `Min price: ৳${urlMinPrice}`,
      onRemove: () => {
        updateDraft("minPrice", "");
        navigate({ minPrice: "", page: 1 });
      },
    });
  }
  if (urlMaxPrice) {
    activeChips.push({
      key: "maxPrice",
      label: `Max price: ৳${urlMaxPrice}`,
      onRemove: () => {
        updateDraft("maxPrice", "");
        navigate({ maxPrice: "", page: 1 });
      },
    });
  }
  if (urlCondition) {
    activeChips.push({
      key: "condition",
      label: `Condition: ${conditionLabel}`,
      onRemove: () => navigate({ condition: "", page: 1 }),
    });
  }
  if (urlLocation) {
    activeChips.push({
      key: "location",
      label: `Location: ${urlLocation}`,
      onRemove: () => {
        updateDraft("location", "");
        navigate({ location: "", page: 1 });
      },
    });
  }

  const hasActiveFilters = activeChips.length > 0;
  const currentState =
    state && state.key === requestKey ? state : null;
  const isLoading = currentState === null;
  const result = currentState?.status === "ready" ? currentState.result : null;
  const errorMessage =
    currentState?.status === "error" ? currentState.message : null;

  let resultLabel = "Loading listings…";
  if (result) {
    const total = result.pagination.total;
    resultLabel = `${total.toLocaleString("en-US")} ${
      total === 1 ? "listing" : "listings"
    }`;
  } else if (errorMessage) {
    resultLabel = "Listings unavailable";
  }

  const handleCategoriesRetry = () => {
    setCategoriesStatus("loading");
    setCategoriesReloadKey((value) => value + 1);
  };

  const renderFilterFields = (idPrefix: string) => (
    <BrowseFilterFields
      idPrefix={idPrefix}
      drafts={drafts}
      onDraftChange={updateDraft}
      category={urlFilters.category}
      onCategoryChange={handleCategoryChange}
      condition={urlCondition}
      onConditionChange={handleConditionChange}
      categories={categories}
      categoriesStatus={categoriesStatus}
      onRetryCategories={handleCategoriesRetry}
      showCategory={!lockedCategoryId}
    />
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside aria-label="Listing filters" className="hidden lg:block">
        <div className={cn(panelClass, "sticky top-24 p-5")}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-ink">Filters</h2>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-full text-xs font-semibold text-brand-700 transition hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Clear all
              </button>
            ) : null}
          </div>
          <div className="mt-5">{renderFilterFields("desktop")}</div>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-ink" aria-live="polite">
            {resultLabel}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              aria-haspopup="dialog"
              className={cn(
                secondaryButtonClass,
                "h-10 gap-2 px-4 lg:hidden",
              )}
            >
              <SlidersHorizontal className="size-4" aria-hidden="true" />
              Filters
              {activeChips.length > 0 ? (
                <span className="grid min-w-5 place-items-center rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                  {activeChips.length}
                </span>
              ) : null}
            </button>

            <div className="relative">
              <label htmlFor="listings-sort" className="sr-only">
                Sort listings
              </label>
              <select
                id="listings-sort"
                value={urlSort}
                onChange={(event) => handleSortChange(event.target.value)}
                className="h-10 w-full appearance-none rounded-full border border-slate-200 bg-white pl-4 pr-9 text-sm font-semibold text-ink outline-none transition hover:border-brand-200 focus:border-brand-300 focus:ring-4 focus:ring-brand-100 sm:w-auto"
              >
                {LISTING_SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {activeChips.length > 0 ? (
          <div
            className="mt-4 flex flex-wrap items-center gap-2"
            aria-label="Active filters"
          >
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50/70 px-3 py-1 text-xs font-semibold text-brand-800 transition hover:border-brand-300 hover:bg-brand-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
              >
                <span className="max-w-56 truncate">{chip.label}</span>
                <X className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="sr-only">Remove filter</span>
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-full px-2 py-1 text-xs font-semibold text-slate-500 underline-offset-4 transition hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              Clear all
            </button>
          </div>
        ) : null}

        <div id="browse-results" className="mt-6 scroll-mt-28">
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
              aria-label="Loading listings"
            >
              <span className="sr-only">Loading listings…</span>
              <div aria-hidden="true" className={GRID_CLASS}>
                {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                  <ListingCardSkeleton key={index} />
                ))}
              </div>
            </div>
          ) : errorMessage !== null ? (
            <div className={cn(panelClass, "px-4 py-6 sm:px-6")}>
              <ErrorState
                title="We couldn't load listings"
                message={errorMessage}
                onRetry={handleRetry}
                retryLabel="Retry"
                className="border-0 shadow-none"
              />
            </div>
          ) : result && result.listings.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No listings match your filters"
              description="Try adjusting your search, price range or condition — or reset the filters to see everything available."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className={secondaryButtonClass}
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                  Reset filters
                </button>
              }
            />
          ) : result ? (
            <ul className={GRID_CLASS}>
              {result.listings.map((listing, index) => (
                <li
                  key={listing._id || `${listing.title}-${index}`}
                  className="h-full"
                >
                  <ListingCard listing={listing} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {result &&
        result.pagination.total > 0 &&
        result.pagination.totalPages > 1 ? (
          <Pagination
            className="mt-8"
            page={result.pagination.page}
            totalPages={result.pagination.totalPages}
            totalItems={result.pagination.total}
            pageSize={result.pagination.limit}
            onPageChange={handlePageChange}
          />
        ) : null}
      </div>

      <Modal
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filters"
        description="Refine listings by keyword, category, price, condition and location."
        footer={
          <div className="flex w-full gap-2">
            <button
              type="button"
              onClick={resetFilters}
              disabled={!hasActiveFilters}
              className={cn(secondaryButtonClass, "flex-1")}
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className={cn(primaryButtonClass, "flex-1")}
            >
              Show results
            </button>
          </div>
        }
      >
        {renderFilterFields("mobile")}
      </Modal>
    </div>
  );
}

"use client";

import {
  Check,
  Package,
  RefreshCw,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import DemoDataNotice from "@/components/dashboard/DemoDataNotice";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import ListingThumb from "@/components/dashboard/ListingThumb";
import PageHeader from "@/components/dashboard/PageHeader";
import Pagination from "@/components/dashboard/Pagination";
import SearchFilterBar, {
  type SearchFilterSelect,
} from "@/components/dashboard/SearchFilterBar";
import StatusBadge from "@/components/dashboard/StatusBadge";
import {
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import { FeaturedBadge } from "@/components/dashboard/admin/AdminBadges";
import {
  approveAdminListing,
  deleteAdminListing,
  featureAdminListing,
  getAdminCategories,
  getAdminListings,
  rejectAdminListing,
  unfeatureAdminListing,
} from "@/lib/services/admin";
import { cn, formatBDT, formatDate } from "@/lib/format";
import type {
  AdminCategory,
  AdminListing,
  AdminListingSort,
  PaginatedAdminListings,
} from "@/lib/types/admin";
import type { ListingStatus } from "@/lib/types/user";

const PAGE_SIZE = 8;
const SEARCH_DEBOUNCE_MS = 350;

const DANGER_SUBTLE_BUTTON_CLASS =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:pointer-events-none disabled:opacity-60";

type StatusFilter = ListingStatus | "all";

type ListingActionType = "approve" | "reject" | "delete";

type ListingAction = {
  type: ListingActionType;
  listing: AdminListing;
};

type ListingsResult = {
  key: string;
  data: PaginatedAdminListings;
  isMock: boolean;
};

const STATUS_OPTIONS: Array<{ label: string; value: StatusFilter }> = [
  { label: "All statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Active", value: "active" },
  { label: "Sold", value: "sold" },
  { label: "Rejected", value: "rejected" },
  { label: "Inactive", value: "inactive" },
];

const SORT_OPTIONS: Array<{ label: string; value: AdminListingSort }> = [
  { label: "Newest first", value: "newest" },
  { label: "Oldest first", value: "oldest" },
  { label: "Price: high to low", value: "price-high" },
  { label: "Price: low to high", value: "price-low" },
  { label: "Title A–Z", value: "title" },
];

export default function AdminListingsView() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<AdminListingSort>("newest");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [pendingAction, setPendingAction] = useState<ListingAction | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [result, setResult] = useState<ListingsResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;

    getAdminCategories()
      .then((response) => {
        if (!cancelled) setCategories(response.data);
      })
      .catch(() => {
        // Category filters are optional; the listing table still works without
        // them if the categories endpoint is temporarily unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const requestKey = `${page}|${status}|${category}|${sort}|${search}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getAdminListings({
      search,
      status,
      category,
      sort,
      page,
      limit: PAGE_SIZE,
    })
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          data: response.data,
          isMock: response.isMock,
        });
        setError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError({
          key: requestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load listings right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, search, status, category, sort, page]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  const listings = current?.data.data ?? [];
  const pagination = current?.data.pagination ?? null;
  const totalPages =
    pagination?.totalPages ??
    Math.max(1, Math.ceil((pagination?.total ?? 0) / PAGE_SIZE));
  const hasActiveFilters =
    Boolean(search) || status !== "all" || category !== "all";

  const categoryOptions = [
    { label: "All categories", value: "all" },
    ...categories.map((entry) => ({ label: entry.name, value: entry.name })),
  ];

  const statusFilter: SearchFilterSelect = {
    id: "admin-listing-status",
    label: "Filter listings by status",
    value: status,
    onChange: (value) => {
      setStatus(value as StatusFilter);
      setPage(1);
    },
    options: STATUS_OPTIONS,
    className: "lg:w-40",
  };

  const categoryFilter: SearchFilterSelect = {
    id: "admin-listing-category",
    label: "Filter listings by category",
    value: category,
    onChange: (value) => {
      setCategory(value);
      setPage(1);
    },
    options: categoryOptions,
    className: "lg:w-44",
  };

  const sortFilter: SearchFilterSelect = {
    id: "admin-listing-sort",
    label: "Sort listings",
    value: sort,
    onChange: (value) => {
      setSort(value as AdminListingSort);
      setPage(1);
    },
    options: SORT_OPTIONS,
    className: "lg:w-44",
  };

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("all");
    setCategory("all");
    setSort("newest");
    setPage(1);
  }

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  function retry() {
    setError(null);
    refresh();
  }

  async function toggleFeature(listing: AdminListing) {
    setBusyId(listing.id);
    try {
      if (listing.featured) {
        await unfeatureAdminListing(listing.id);
        toast.success("Listing removed from featured.");
      } else {
        await featureAdminListing(listing.id);
        toast.success("Listing featured on the marketplace.");
      }
      refresh();
    } catch (caught) {
      toast.error(
        caught instanceof Error && caught.message
          ? caught.message
          : "We couldn't update that listing. Please try again.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function runAction() {
    if (!pendingAction) return;
    const { type, listing } = pendingAction;

    if (type === "approve") {
      await approveAdminListing(listing.id);
      toast.success(`“${listing.title}” is now live.`);
    } else if (type === "reject") {
      await rejectAdminListing(listing.id);
      toast.success(`“${listing.title}” was rejected.`);
    } else {
      await deleteAdminListing(listing.id);
      toast.success(`“${listing.title}” was removed.`);
    }

    refresh();
  }

  const actionCopy = pendingAction
    ? pendingAction.type === "approve"
      ? {
          title: `Approve “${pendingAction.listing.title}”?`,
          description:
            "The listing will become visible on the marketplace and buyers can start ordering it.",
          confirmLabel: "Approve listing",
          variant: "default" as const,
        }
      : pendingAction.type === "reject"
        ? {
            title: `Reject “${pendingAction.listing.title}”?`,
            description:
              "The listing will stay hidden from buyers and the seller will be asked to review it before resubmitting.",
            confirmLabel: "Reject listing",
            variant: "danger" as const,
          }
        : {
            title: `Remove “${pendingAction.listing.title}”?`,
            description:
              "This permanently removes the listing from the marketplace. Orders that already reference it keep their history.",
            confirmLabel: "Remove listing",
            variant: "danger" as const,
          }
    : null;

  const columns: DataTableColumn<AdminListing>[] = [
    {
      key: "listing",
      header: "Listing",
      mobile: "primary",
      className: "min-w-[250px]",
      cell: (listing) => (
        <div className="flex items-center gap-3">
          <ListingThumb
            image={listing.image}
            title={listing.title}
            className="size-12 rounded-xl"
          />
          <div className="min-w-0">
            <p className="line-clamp-1 text-sm font-semibold text-ink">
              {listing.title}
            </p>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
              {listing.seller.businessName ?? listing.seller.name}
            </p>
            <p className="mt-1 text-[11px] text-slate-400 2xl:hidden">
              {formatDate(listing.createdAt)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
      mobileLabel: "Category",
      cell: (listing) => (
        <span className="text-xs font-medium text-slate-600">
          {listing.category}
        </span>
      ),
    },
    {
      key: "price",
      header: "Price",
      mobileLabel: "Price",
      cell: (listing) => (
        <span className="whitespace-nowrap font-semibold text-ink">
          {formatBDT(listing.price)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      mobileLabel: "Status",
      cell: (listing) => (
        <StatusBadge status={listing.status} kind="listing" />
      ),
    },
    {
      key: "featured",
      header: "Feature",
      mobileLabel: "Feature",
      cell: (listing) => <FeaturedBadge featured={listing.featured} />,
    },
    {
      key: "created",
      header: "Listed",
      mobile: "hidden",
      className: "hidden 2xl:table-cell",
      headerClassName: "hidden 2xl:table-cell",
      cell: (listing) => (
        <span className="whitespace-nowrap text-xs text-slate-500">
          {formatDate(listing.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "full",
      className: "w-[260px] text-right",
      headerClassName: "w-[260px] text-right",
      cell: (listing) => (
        <div className="flex flex-wrap gap-2 lg:justify-end">
          {listing.status === "pending" ? (
            <>
              <button
                type="button"
                onClick={() => setPendingAction({ type: "approve", listing })}
                className={cn(subtleButtonClass, "w-full lg:w-auto")}
              >
                <Check className="size-3.5" aria-hidden="true" />
                Approve
              </button>
              <button
                type="button"
                onClick={() => setPendingAction({ type: "reject", listing })}
                className={cn(subtleButtonClass, "w-full lg:w-auto")}
              >
                <X className="size-3.5" aria-hidden="true" />
                Reject
              </button>
            </>
          ) : null}

          <button
            type="button"
            onClick={() => toggleFeature(listing)}
            disabled={busyId === listing.id}
            className={cn(subtleButtonClass, "w-full lg:w-auto")}
          >
            <Star
              className={cn(
                "size-3.5",
                listing.featured && "fill-amber-400 text-amber-500",
              )}
              aria-hidden="true"
            />
            {listing.featured ? "Unfeature" : "Feature"}
          </button>

          <button
            type="button"
            onClick={() => setPendingAction({ type: "delete", listing })}
            className={cn(DANGER_SUBTLE_BUTTON_CLASS, "w-full lg:w-auto")}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Remove
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Marketplace quality"
        title="Listings"
        description="Review new submissions, feature standout finds and remove items that break marketplace rules."
        action={
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className={secondaryButtonClass}
          >
            <RefreshCw
              className={cn("size-4", loading && "animate-spin")}
              aria-hidden="true"
            />
            Refresh
          </button>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load listings"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <DemoDataNotice
            show={Boolean(current?.isMock)}
            message="Preview data — the admin listings API isn't connected yet, so this moderation queue uses sample listings from src/lib/mock. Filters, sorting and moderation actions work on the sample set."
          />

          <SearchFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchLabel="Search listings"
            searchPlaceholder="Search by title, seller or category…"
            filters={[statusFilter, categoryFilter, sortFilter]}
            actions={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={cn(subtleButtonClass, "h-11 px-4")}
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Clear filters
                </button>
              ) : undefined
            }
          />

          <DataTable<AdminListing>
            columns={columns}
            rows={listings}
            getRowKey={(listing) => listing.id}
            loading={loading}
            skeletonRows={PAGE_SIZE}
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  icon={Package}
                  title="No listings match your filters"
                  description={
                    search
                      ? `We couldn't find any listings matching “${search}”. Try a different search or reset the filters.`
                      : "There are no listings in this status/category combination right now."
                  }
                  action={
                    <button
                      type="button"
                      onClick={clearFilters}
                      className={secondaryButtonClass}
                    >
                      <X className="size-4" aria-hidden="true" />
                      Clear filters
                    </button>
                  }
                />
              ) : (
                <EmptyState
                  icon={Package}
                  title="No listings yet"
                  description="New marketplace listings will appear here for review."
                />
              )
            }
            footer={
              !loading && current && listings.length > 0 && pagination ? (
                <Pagination
                  page={pagination.page}
                  totalPages={totalPages}
                  totalItems={pagination.total}
                  pageSize={pagination.limit || PAGE_SIZE}
                  onPageChange={(nextPage) => {
                    setPage(nextPage);
                    if (typeof window !== "undefined") {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                />
              ) : undefined
            }
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
        title={actionCopy?.title ?? "Confirm action"}
        description={actionCopy?.description ?? ""}
        confirmLabel={actionCopy?.confirmLabel ?? "Confirm"}
        variant={actionCopy?.variant ?? "default"}
        onConfirm={runAction}
      />
    </div>
  );
}

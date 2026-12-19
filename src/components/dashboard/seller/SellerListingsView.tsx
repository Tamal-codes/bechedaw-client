"use client";

import {
  AlertCircle,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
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
  primaryButtonClass,
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import { cn, formatBDT, formatDate } from "@/lib/format";
import {
  deleteSellerListing,
  getSellerListings,
  type PaginatedSellerListings,
  type SellerListing,
  type SellerListingStatus,
} from "@/lib/services/seller";

const PAGE_SIZE = 8;
const SEARCH_DEBOUNCE_MS = 350;

const DANGER_SUBTLE_BUTTON_CLASS =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:pointer-events-none disabled:opacity-60";

type StatusFilter = SellerListingStatus | "all";

type ListingsResult = {
  key: string;
  data: PaginatedSellerListings;
};

const STATUS_OPTIONS: Array<{ label: string; value: StatusFilter }> = [
  { label: "All statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Active", value: "active" },
  { label: "Rejected", value: "rejected" },
  { label: "Sold", value: "sold" },
];

export default function SellerListingsView() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState<SellerListing | null>(null);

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

  const requestKey = `${page}|${status}|${search}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getSellerListings({
      page,
      limit: PAGE_SIZE,
      status: status === "all" ? undefined : status,
      search,
    })
      .then((data) => {
        if (cancelled) return;
        setResult({ key: requestKey, data });
        setError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError({
          key: requestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load your listings right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [page, status, search, reloadKey, requestKey]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  const listings = current?.data.data ?? [];
  const pagination = current?.data.pagination ?? null;
  const totalPages = Math.max(
    1,
    pagination?.totalPages ?? Math.ceil((pagination?.total ?? 0) / PAGE_SIZE),
  );
  const hasActiveFilters = Boolean(search) || status !== "all";

  const statusFilter: SearchFilterSelect = {
    id: "seller-listing-status",
    label: "Filter listings by status",
    value: status,
    onChange: (value) => {
      setStatus(value as StatusFilter);
      setPage(1);
    },
    options: STATUS_OPTIONS,
    className: "lg:w-48",
  };

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  function retry() {
    setError(null);
    refresh();
  }

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("all");
    setPage(1);
  }

  async function runDelete() {
    const target = deleteTarget;
    if (!target) return;

    const message = await deleteSellerListing(target._id);
    toast.success(message);

    if (page > 1 && listings.length === 1) {
      setPage((value) => value - 1);
    } else {
      refresh();
    }
  }

  const columns: DataTableColumn<SellerListing>[] = [
    {
      key: "listing",
      header: "Listing",
      mobile: "primary",
      className: "min-w-[240px]",
      cell: (listing) => (
        <div className="flex items-start gap-3">
          <ListingThumb
            image={listing.images[0]}
            title={listing.title}
            className="size-12 rounded-xl"
          />
          <div className="min-w-0">
            <p className="line-clamp-1 text-sm font-semibold text-ink">
              {listing.title}
            </p>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
              {[listing.categoryName, listing.location]
                .filter(Boolean)
                .join(" · ") || "Uncategorised"}
            </p>
            {listing.status === "rejected" && listing.rejectionReason ? (
              <p className="mt-1.5 flex items-start gap-1 text-xs font-medium leading-relaxed text-rose-600">
                <AlertCircle
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="line-clamp-3">
                  Reason: {listing.rejectionReason}
                </span>
              </p>
            ) : null}
          </div>
        </div>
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
      key: "views",
      header: "Views",
      mobileLabel: "Views",
      cell: (listing) => (
        <span className="text-xs font-medium text-slate-600">
          {listing.views.toLocaleString("en-US")}
        </span>
      ),
    },
    {
      key: "created",
      header: "Created",
      mobileLabel: "Created",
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
      className: "w-[190px] text-right",
      headerClassName: "w-[190px] text-right",
      cell: (listing) => (
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <Link
            href={`/dashboard/seller/listings/${encodeURIComponent(listing._id)}/edit`}
            className={cn(subtleButtonClass, "w-full lg:w-auto")}
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            Edit
          </Link>
          <button
            type="button"
            onClick={() => setDeleteTarget(listing)}
            className={cn(DANGER_SUBTLE_BUTTON_CLASS, "w-full lg:w-auto")}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Seller workspace"
        title="My Listings"
        description="Manage the items you have for sale — edit details, track views and remove listings you no longer need."
        action={
          <>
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
            <Link
              href="/dashboard/seller/listings/create"
              className={primaryButtonClass}
            >
              <Plus className="size-4" aria-hidden="true" />
              Create listing
            </Link>
          </>
        }
      />

      {errorMessage ? (
        <ErrorState
          title="We couldn't load your listings"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <SearchFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchLabel="Search your listings"
            searchPlaceholder="Search your listings by title…"
            filters={[statusFilter]}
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

          <DataTable<SellerListing>
            columns={columns}
            rows={listings}
            getRowKey={(listing) => listing._id}
            loading={loading}
            skeletonRows={PAGE_SIZE}
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  icon={Package}
                  title="No listings match your filters"
                  description={
                    search
                      ? `We couldn't find any of your listings matching “${search}”. Try a different search or reset the filters.`
                      : "You don't have any listings with this status right now."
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
                  description="Create your first listing to start selling on Bechedaw. New listings go live after admin approval."
                  action={
                    <Link
                      href="/dashboard/seller/listings/create"
                      className={primaryButtonClass}
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      Create your first listing
                    </Link>
                  }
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
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete “${deleteTarget?.title ?? "this listing"}”?`}
        description="This removes the listing from your storefront. If it already has orders, it will be archived instead so order history stays intact."
        confirmLabel="Delete listing"
        variant="danger"
        onConfirm={runDelete}
      />
    </div>
  );
}

"use client";

import {
  Check,
  Eye,
  ImageOff,
  Package,
  RefreshCw,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import { TextAreaField } from "@/components/dashboard/FormField";
import ListingThumb from "@/components/dashboard/ListingThumb";
import Modal from "@/components/dashboard/Modal";
import PageHeader from "@/components/dashboard/PageHeader";
import Pagination from "@/components/dashboard/Pagination";
import SearchFilterBar, {
  type SearchFilterSelect,
} from "@/components/dashboard/SearchFilterBar";
import SideDrawer from "@/components/dashboard/SideDrawer";
import StatusBadge from "@/components/dashboard/StatusBadge";
import {
  dangerButtonClass,
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import { FeaturedBadge } from "@/components/dashboard/admin/AdminBadges";
import {
  approveAdminListing,
  deleteAdminListing,
  featureAdminListing,
  getAdminListingCategories,
  getAdminListings,
  rejectAdminListing,
  unfeatureAdminListing,
} from "@/lib/services/admin";
import { cn, formatBDT, formatDate } from "@/lib/format";
import type {
  AdminListingCategory,
  AdminListingItem,
  AdminListingSortOrder,
  PaginatedAdminListingItems,
} from "@/lib/types/admin";

const PAGE_SIZE = 8;
const SEARCH_DEBOUNCE_MS = 350;

const DANGER_SUBTLE_BUTTON_CLASS =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:pointer-events-none disabled:opacity-60";

type ListingTab = "all" | "pending" | "approved" | "rejected";

const TABS: Array<{ value: ListingTab; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const EMPTY_COPY: Record<ListingTab, { title: string; description: string }> = {
  all: {
    title: "No listings yet",
    description:
      "Listings created by sellers will appear here for review and moderation.",
  },
  pending: {
    title: "No pending listings",
    description:
      "New submissions waiting for review will appear here as soon as they are created.",
  },
  approved: {
    title: "No approved listings",
    description:
      "Listings that pass review will appear here once they are approved.",
  },
  rejected: {
    title: "No rejected listings",
    description:
      "Listings rejected during review will be listed here for reference.",
  },
};

const SORT_OPTIONS: Array<{ label: string; value: AdminListingSortOrder }> = [
  { label: "Newest first", value: "newest" },
  { label: "Oldest first", value: "oldest" },
  { label: "Price: low to high", value: "price_asc" },
  { label: "Price: high to low", value: "price_desc" },
  { label: "Most viewed", value: "popular" },
];

type ListingsResult = {
  key: string;
  data: PaginatedAdminListingItems;
};

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm text-slate-700">{value}</dd>
    </div>
  );
}

function DrawerImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="grid aspect-square place-items-center rounded-2xl bg-slate-100 text-slate-400">
        <ImageOff className="size-5" aria-hidden="true" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="aspect-square w-full rounded-2xl object-cover ring-1 ring-slate-200/70"
    />
  );
}

function ListingDetails({ listing }: { listing: AdminListingItem }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-ink">Images</h3>
        {listing.images.length > 0 ? (
          <div className="mt-3 grid grid-cols-2 gap-3">
            {listing.images.map((image, index) => (
              <DrawerImage
                key={`${image}-${index}`}
                src={image}
                alt={`${listing.title} image ${index + 1}`}
              />
            ))}
          </div>
        ) : (
          <div className="mt-3 grid h-36 place-items-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 text-slate-400">
            <ImageOff className="size-5" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={listing.status} kind="listing" />
        <FeaturedBadge featured={listing.isFeatured} />
        <span className="text-[11px] text-slate-400">
          {listing.views} view{listing.views === 1 ? "" : "s"} · Listed{" "}
          {formatDate(listing.createdAt)}
        </span>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-ink">Description</h4>
        <p className="mt-2 whitespace-pre-line rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-600">
          {listing.description || "No description provided."}
        </p>
      </div>

      {listing.status === "rejected" && listing.rejectionReason ? (
        <div>
          <h4 className="text-sm font-semibold text-ink">Rejection reason</h4>
          <p className="mt-2 rounded-2xl border border-rose-200/80 bg-rose-50/60 p-4 text-sm leading-relaxed text-rose-700">
            {listing.rejectionReason}
          </p>
        </div>
      ) : null}

      <div>
        <h4 className="text-sm font-semibold text-ink">Seller information</h4>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
          <DetailRow
            label="Seller"
            value={listing.sellerName || "Unknown seller"}
          />
          <DetailRow
            label="Email"
            value={listing.sellerEmail || "Not provided"}
          />
          <DetailRow
            label="Category"
            value={listing.categoryName || "Uncategorised"}
          />
          <DetailRow
            label="Condition"
            value={listing.condition || "Not specified"}
          />
          <DetailRow label="Price" value={formatBDT(listing.price)} />
          <DetailRow
            label="Location"
            value={listing.location || "Not specified"}
          />
          <DetailRow label="Listed" value={formatDate(listing.createdAt)} />
          <DetailRow label="Views" value={String(listing.views)} />
        </dl>
      </div>
    </div>
  );
}

export default function AdminListingsView() {
  const [tab, setTab] = useState<ListingTab>("pending");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<AdminListingSortOrder>("newest");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [categories, setCategories] = useState<AdminListingCategory[]>([]);
  const [result, setResult] = useState<ListingsResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  const [selectedListing, setSelectedListing] =
    useState<AdminListingItem | null>(null);
  const [removeTarget, setRemoveTarget] = useState<AdminListingItem | null>(
    null,
  );
  const [rejectTarget, setRejectTarget] = useState<AdminListingItem | null>(
    null,
  );
  const [rejectReason, setRejectReason] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;

    getAdminListingCategories()
      .then((rows) => {
        if (!cancelled) setCategories(rows);
      })
      .catch(() => {
        // Category filters are optional; the listing table still works
        // without them if the categories endpoint is unavailable.
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const requestKey = `${page}|${tab}|${category}|${sort}|${search}|${reloadKey}`;
  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  useEffect(() => {
    let cancelled = false;

    getAdminListings({
      search,
      status: tab,
      category,
      sort,
      page,
      limit: PAGE_SIZE,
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
              : "We couldn't load listings right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, search, tab, category, sort, page]);

  const listings = current?.data.data ?? [];
  const pagination = current?.data.pagination ?? null;
  const totalPages =
    pagination?.totalPages ??
    Math.max(1, Math.ceil((pagination?.total ?? 0) / PAGE_SIZE));
  const hasActiveFilters = Boolean(search) || category !== "all";

  const categoryOptions = [
    { label: "All categories", value: "all" },
    ...categories.map((entry) => ({ label: entry.name, value: entry._id })),
  ];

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
      setSort(value as AdminListingSortOrder);
      setPage(1);
    },
    options: SORT_OPTIONS,
    className: "lg:w-44",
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
    setCategory("all");
    setSort("newest");
    setPage(1);
  }

  function openReject(listing: AdminListingItem) {
    setRejectTarget(listing);
    setRejectReason("");
  }

  function closeReject() {
    if (rejecting) return;
    setRejectTarget(null);
    setRejectReason("");
  }

  async function approveListing(listing: AdminListingItem) {
    if (busyId) return;
    setBusyId(listing._id);
    try {
      const message = await approveAdminListing(listing._id);
      toast.success(message);
      if (selectedListing?._id === listing._id) setSelectedListing(null);
      refresh();
    } catch (caught: unknown) {
      toast.error(
        caught instanceof Error && caught.message
          ? caught.message
          : "We couldn't approve that listing. Please try again.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function toggleFeature(listing: AdminListingItem) {
    if (busyId) return;
    setBusyId(listing._id);
    try {
      const message = listing.isFeatured
        ? await unfeatureAdminListing(listing._id)
        : await featureAdminListing(listing._id);
      toast.success(message);
      if (selectedListing?._id === listing._id) setSelectedListing(null);
      refresh();
    } catch (caught: unknown) {
      toast.error(
        caught instanceof Error && caught.message
          ? caught.message
          : "We couldn't update that listing. Please try again.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function submitReject() {
    if (!rejectTarget || rejecting) return;

    setRejecting(true);
    try {
      const message = await rejectAdminListing(
        rejectTarget._id,
        rejectReason.trim() || undefined,
      );
      toast.success(message);
      if (selectedListing?._id === rejectTarget._id) setSelectedListing(null);
      setRejectTarget(null);
      setRejectReason("");
      refresh();
    } catch (caught: unknown) {
      toast.error(
        caught instanceof Error && caught.message
          ? caught.message
          : "We couldn't reject that listing. Please try again.",
      );
    } finally {
      setRejecting(false);
    }
  }

  async function confirmRemove() {
    if (!removeTarget) return;
    const message = await deleteAdminListing(removeTarget._id);
    toast.success(message);
    if (selectedListing?._id === removeTarget._id) setSelectedListing(null);
    setRemoveTarget(null);
    refresh();
  }

  const columns: DataTableColumn<AdminListingItem>[] = [
    {
      key: "listing",
      header: "Listing",
      mobile: "primary",
      className: "min-w-[240px]",
      cell: (listing) => (
        <div className="flex items-center gap-3">
          <ListingThumb
            image={listing.images[0]}
            title={listing.title}
            className="size-12 rounded-xl"
          />
          <div className="min-w-0">
            <p className="line-clamp-1 text-sm font-semibold text-ink">
              {listing.title}
            </p>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
              {listing.sellerName || "Unknown seller"}
            </p>
            <p className="line-clamp-1 text-[11px] text-slate-400">
              {listing.sellerEmail || "No email"}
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
          {listing.categoryName || "Uncategorised"}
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
      key: "condition",
      header: "Condition",
      mobileLabel: "Condition",
      cell: (listing) => (
        <span className="text-xs font-medium text-slate-600">
          {listing.condition || "Not specified"}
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
      header: "Featured",
      mobileLabel: "Featured",
      cell: (listing) => <FeaturedBadge featured={listing.isFeatured} />,
    },
    {
      key: "views",
      header: "Views",
      mobileLabel: "Views",
      cell: (listing) => (
        <span className="whitespace-nowrap text-xs font-medium text-slate-600">
          {listing.views}
        </span>
      ),
    },
    {
      key: "created",
      header: "Listed",
      mobileLabel: "Listed",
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
      className: "min-w-[260px] text-right",
      headerClassName: "w-[260px] text-right",
      cell: (listing) => {
        const busy = busyId === listing._id;

        return (
          <div className="flex flex-wrap gap-2 lg:justify-end">
            <button
              type="button"
              onClick={() => setSelectedListing(listing)}
              className={cn(subtleButtonClass, "w-full lg:w-auto")}
            >
              <Eye className="size-3.5" aria-hidden="true" />
              View
            </button>

            {listing.status === "pending" ? (
              <>
                <button
                  type="button"
                  onClick={() => approveListing(listing)}
                  disabled={busy}
                  className={cn(subtleButtonClass, "w-full lg:w-auto")}
                >
                  <Check className="size-3.5" aria-hidden="true" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => openReject(listing)}
                  disabled={busy}
                  className={cn(subtleButtonClass, "w-full lg:w-auto")}
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Reject
                </button>
              </>
            ) : null}

            {listing.status === "approved" ? (
              <button
                type="button"
                onClick={() => toggleFeature(listing)}
                disabled={busy}
                className={cn(subtleButtonClass, "w-full lg:w-auto")}
              >
                <Star
                  className={cn(
                    "size-3.5",
                    listing.isFeatured && "fill-amber-400 text-amber-500",
                  )}
                  aria-hidden="true"
                />
                {listing.isFeatured ? "Unfeature" : "Feature"}
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setRemoveTarget(listing)}
              disabled={busy}
              className={cn(DANGER_SUBTLE_BUTTON_CLASS, "w-full lg:w-auto")}
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Remove
            </button>
          </div>
        );
      },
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
          retryLabel="Retry"
        />
      ) : (
        <>
          <div
            role="tablist"
            aria-label="Filter listings by status"
            className="flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_14px_40px_-34px_rgba(11,23,69,0.4)]"
          >
            {TABS.map((entry) => (
              <button
                key={entry.value}
                type="button"
                role="tab"
                aria-selected={tab === entry.value}
                onClick={() => {
                  setTab(entry.value);
                  setPage(1);
                }}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100",
                  tab === entry.value
                    ? "bg-brand-600 text-white shadow-md shadow-brand-600/20"
                    : "text-slate-600 hover:bg-slate-100 hover:text-ink",
                )}
              >
                {entry.label}
              </button>
            ))}
          </div>

          <SearchFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchLabel="Search listings"
            searchPlaceholder="Search by title or description…"
            filters={[categoryFilter, sortFilter]}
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

          <DataTable<AdminListingItem>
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
                      ? `We couldn't find any listings matching “${search}”. Try a different search or reset the filters.`
                      : "There are no listings in this category right now."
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
                  title={EMPTY_COPY[tab].title}
                  description={EMPTY_COPY[tab].description}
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

      <SideDrawer
        open={Boolean(selectedListing)}
        onClose={() => setSelectedListing(null)}
        title={selectedListing?.title || "Listing details"}
        description={
          selectedListing
            ? `${formatBDT(selectedListing.price)} · ${selectedListing.categoryName || "Uncategorised"}`
            : undefined
        }
        footer={
          <button
            type="button"
            onClick={() => setSelectedListing(null)}
            className={cn(secondaryButtonClass, "w-full sm:w-auto")}
          >
            Close
          </button>
        }
      >
        {selectedListing ? (
          <ListingDetails listing={selectedListing} />
        ) : null}
      </SideDrawer>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={closeReject}
        title={
          rejectTarget ? `Reject “${rejectTarget.title}”` : "Reject listing"
        }
        description="Optionally tell the seller why this listing was rejected."
        closeOnBackdrop={!rejecting}
        hideCloseButton={rejecting}
        footer={
          <>
            <button
              type="button"
              onClick={closeReject}
              disabled={rejecting}
              className={cn(secondaryButtonClass, "w-full sm:w-auto")}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitReject}
              disabled={rejecting}
              className={cn(dangerButtonClass, "w-full sm:w-auto")}
            >
              {rejecting ? "Rejecting…" : "Reject listing"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
            <p className="text-xs font-semibold text-ink">
              {rejectTarget?.title}
            </p>
            <p className="mt-0.5 break-all text-xs text-slate-500">
              {rejectTarget?.sellerName}
              {rejectTarget?.sellerEmail
                ? ` · ${rejectTarget.sellerEmail}`
                : ""}
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              {rejectTarget ? formatBDT(rejectTarget.price) : ""}
            </p>
          </div>

          <div>
            <TextAreaField
              id="listing-rejection-reason"
              label="Reason for rejection"
              rows={4}
              maxLength={300}
              value={rejectReason}
              onChange={(event) =>
                setRejectReason(event.target.value.slice(0, 300))
              }
              placeholder="For example: the photos don't match the item, or the description is incomplete."
              hint="Optional. This reason is shared with the seller."
            />
            <p className="mt-1 text-right text-[11px] text-slate-400">
              {rejectReason.length}/300
            </p>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null);
        }}
        title={
          removeTarget
            ? `Remove “${removeTarget.title}”?`
            : "Remove listing?"
        }
        description="This removes the listing from the marketplace. Orders that already reference it keep their history."
        confirmLabel="Remove listing"
        variant="danger"
        onConfirm={confirmRemove}
      />
    </div>
  );
}

"use client";

import {
  Ban,
  Check,
  Eye,
  FileText,
  RefreshCw,
  RotateCcw,
  Store,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";
import DataTable, {
  type DataTableColumn,
} from "@/components/dashboard/DataTable";
import DemoDataNotice from "@/components/dashboard/DemoDataNotice";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import { TextAreaField } from "@/components/dashboard/FormField";
import ListingThumb from "@/components/dashboard/ListingThumb";
import Modal from "@/components/dashboard/Modal";
import PageHeader from "@/components/dashboard/PageHeader";
import SideDrawer from "@/components/dashboard/SideDrawer";
import StatusBadge from "@/components/dashboard/StatusBadge";
import UserAvatar from "@/components/dashboard/UserAvatar";
import {
  dangerButtonClass,
  panelClass,
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import DocumentPreview from "@/components/dashboard/admin/DocumentPreview";
import {
  approveAdminSeller,
  banAdminSeller,
  getAdminSellers,
  rejectAdminSeller,
  suspendAdminSeller,
} from "@/lib/services/admin";
import { cn, formatBDT, formatDate, shortOrderId } from "@/lib/format";
import type {
  AdminSeller,
  AdminSellerStatus,
} from "@/lib/types/admin";

const APPROVE_BUTTON_CLASS =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100 disabled:pointer-events-none disabled:opacity-60";

const REJECT_BUTTON_CLASS =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:pointer-events-none disabled:opacity-60";

const TABS: Array<{ value: AdminSellerStatus; label: string }> = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "suspended", label: "Suspended" },
];

const EMPTY_COPY: Record<
  AdminSellerStatus,
  { title: string; description: string }
> = {
  pending: {
    title: "No pending applications",
    description:
      "New seller applications will appear here as soon as they are submitted.",
  },
  approved: {
    title: "No approved sellers",
    description: "Approved storefronts will appear here once applications pass review.",
  },
  rejected: {
    title: "No rejected applications",
    description:
      "Applications that don't meet the marketplace requirements will be listed here.",
  },
  suspended: {
    title: "No suspended sellers",
    description:
      "Sellers suspended for policy or fulfilment issues will appear here.",
  },
};

type SellersResult = {
  key: string;
  data: AdminSeller[];
  isMock: boolean;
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

function SellerDetails({ seller }: { seller: AdminSeller }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <UserAvatar name={seller.name} image={seller.image} size="lg" />
        <div className="min-w-0 pt-0.5">
          <h3 className="text-lg font-semibold tracking-[-0.02em] text-ink">
            {seller.businessName}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">{seller.name}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={seller.status} kind="seller" />
            <span className="text-[11px] text-slate-400">
              Applied {formatDate(seller.submittedAt)}
            </span>
          </div>
        </div>
      </div>

      <p className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-600">
        {seller.businessDescription}
      </p>

      <div>
        <h4 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <FileText className="size-4 text-slate-400" aria-hidden="true" />
          Submitted document
        </h4>
        <a
          href={seller.documentUrl || undefined}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "mt-3 block overflow-hidden rounded-2xl",
            !seller.documentUrl && "pointer-events-none",
          )}
          aria-label={`Open ${seller.businessName} document`}
        >
          <DocumentPreview
            url={seller.documentUrl}
            title={seller.businessName}
            className="h-44 w-full"
          />
        </a>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
        <DetailRow label="Email" value={seller.email} />
        <DetailRow label="Phone" value={seller.phone ?? "Not provided"} />
        <DetailRow
          label="Approved"
          value={seller.approvedAt ? formatDate(seller.approvedAt) : "Not yet"}
        />
        <DetailRow
          label="Listings"
          value={seller.listingCount.toLocaleString("en-US")}
        />
        <DetailRow
          label="Sales"
          value={seller.sales.toLocaleString("en-US")}
        />
        <DetailRow label="Revenue" value={formatBDT(seller.revenue)} />
      </dl>

      {seller.rejectionReason ? (
        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/70 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-rose-600">
            {seller.status === "rejected" ? "Rejection reason" : "Status note"}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-rose-800">
            {seller.rejectionReason}
          </p>
        </div>
      ) : null}

      <div>
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-sm font-semibold text-ink">Listings</h4>
          <span className="text-[11px] text-slate-400">
            {seller.listingCount} total
          </span>
        </div>

        {seller.listings.length > 0 ? (
          <ul className="mt-3 divide-y divide-slate-100">
            {seller.listings.map((listing) => (
              <li key={listing.id} className="py-3 first:pt-1 last:pb-0">
                <div className="flex items-start gap-3">
                  <ListingThumb
                    image={listing.image}
                    title={listing.title}
                    className="size-11 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold text-ink">
                      {listing.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {formatBDT(listing.price)} · {listing.category}
                    </p>
                    <div className="mt-1.5">
                      <StatusBadge status={listing.status} kind="listing" />
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            compact
            icon={Store}
            title="No listings yet"
            description="Listings created by this seller will appear here."
            className="mt-3"
          />
        )}
      </div>

      <div>
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-sm font-semibold text-ink">Recent sales</h4>
          <span className="text-[11px] text-slate-400">
            {seller.sales} total
          </span>
        </div>

        {seller.recentSales.length > 0 ? (
          <ul className="mt-3 divide-y divide-slate-100">
            {seller.recentSales.map((order) => (
              <li
                key={order.id}
                className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="line-clamp-1 text-sm font-semibold text-ink">
                    {shortOrderId(order.id, order.orderNumber)}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                    {order.buyer.name} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-ink">
                    {formatBDT(order.amount)}
                  </p>
                  <StatusBadge
                    status={order.orderStatus}
                    kind="order"
                    className="mt-1"
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            compact
            icon={Store}
            title="No sales yet"
            description="Orders placed with this seller will appear here."
            className="mt-3"
          />
        )}
      </div>
    </div>
  );
}

export default function AdminSellersView() {
  const [tab, setTab] = useState<AdminSellerStatus>("pending");
  const [reloadKey, setReloadKey] = useState(0);

  const [result, setResult] = useState<SellersResult | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  const [selectedSeller, setSelectedSeller] = useState<AdminSeller | null>(
    null,
  );
  const [approveTarget, setApproveTarget] = useState<AdminSeller | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<AdminSeller | null>(null);
  const [banTarget, setBanTarget] = useState<AdminSeller | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminSeller | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState<string | undefined>(undefined);
  const [rejecting, setRejecting] = useState(false);

  const requestKey = `admin-sellers-${reloadKey}`;
  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  useEffect(() => {
    let cancelled = false;

    getAdminSellers({ status: "all" })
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
              : "We couldn't load sellers right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const sellers = current?.data ?? [];
  const counts: Record<AdminSellerStatus, number> = {
    pending: 0,
    approved: 0,
    rejected: 0,
    suspended: 0,
  };
  for (const seller of sellers) counts[seller.status] += 1;

  const filtered = sellers.filter((seller) => seller.status === tab);

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  function retry() {
    setError(null);
    refresh();
  }

  function closeReject() {
    if (rejecting) return;
    setRejectTarget(null);
    setRejectReason("");
    setRejectError(undefined);
  }

  function openReject(seller: AdminSeller) {
    setRejectTarget(seller);
    setRejectReason("");
    setRejectError(undefined);
  }

  async function submitReject() {
    if (!rejectTarget) return;
    const reason = rejectReason.trim();
    if (reason.length < 5) {
      setRejectError(
        "Please give the applicant a clear reason (at least 5 characters).",
      );
      return;
    }

    setRejecting(true);
    try {
      await rejectAdminSeller(rejectTarget.id, reason);
      toast.success(`${rejectTarget.businessName} application rejected.`);
      setRejectTarget(null);
      setRejectReason("");
      setRejectError(undefined);
      if (selectedSeller?.id === rejectTarget.id) setSelectedSeller(null);
      refresh();
    } catch (caught) {
      toast.error(
        caught instanceof Error && caught.message
          ? caught.message
          : "We couldn't reject that application. Please try again.",
      );
    } finally {
      setRejecting(false);
    }
  }

  async function runApprove() {
    if (!approveTarget) return;
    await approveAdminSeller(approveTarget.id);
    toast.success(`${approveTarget.businessName} is now an approved seller.`);
    if (selectedSeller?.id === approveTarget.id) setSelectedSeller(null);
    refresh();
  }

  async function runSuspend() {
    if (!suspendTarget) return;
    await suspendAdminSeller(suspendTarget.id);
    toast.success(`${suspendTarget.businessName} has been suspended.`);
    if (selectedSeller?.id === suspendTarget.id) setSelectedSeller(null);
    refresh();
  }

  async function runBan() {
    if (!banTarget) return;
    await banAdminSeller(banTarget);
    toast.success(
      `${banTarget.businessName} has been banned and suspended.`,
    );
    if (selectedSeller?.id === banTarget.id) setSelectedSeller(null);
    refresh();
  }

  const columns: DataTableColumn<AdminSeller>[] = [
    {
      key: "seller",
      header: "Seller",
      mobile: "primary",
      cell: (seller) => (
        <div className="flex items-center gap-3">
          <UserAvatar name={seller.name} image={seller.image} size="md" />
          <div className="min-w-0">
            <p className="line-clamp-1 text-sm font-semibold text-ink">
              {seller.businessName}
            </p>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
              {seller.name} · {seller.email}
            </p>
            <p className="mt-1 text-[11px] text-slate-400 lg:hidden">
              Applied {formatDate(seller.submittedAt)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      mobileLabel: "Status",
      cell: (seller) => <StatusBadge status={seller.status} kind="seller" />,
    },
    {
      key: "listings",
      header: "Listings",
      mobileLabel: "Listings",
      cell: (seller) => (
        <span className="text-sm font-semibold text-ink">
          {seller.listingCount.toLocaleString("en-US")}
        </span>
      ),
    },
    {
      key: "sales",
      header: "Sales",
      mobileLabel: "Sales",
      cell: (seller) => (
        <span className="text-sm font-semibold text-ink">
          {seller.sales.toLocaleString("en-US")}
        </span>
      ),
    },
    {
      key: "revenue",
      header: "Revenue",
      mobileLabel: "Revenue",
      cell: (seller) => (
        <span className="whitespace-nowrap font-semibold text-ink">
          {formatBDT(seller.revenue)}
        </span>
      ),
    },
    {
      key: "submitted",
      header: "Applied",
      mobile: "hidden",
      cell: (seller) => (
        <span className="whitespace-nowrap text-xs text-slate-500">
          {formatDate(seller.submittedAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "full",
      className: "text-right",
      headerClassName: "text-right",
      cell: (seller) => (
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <button
            type="button"
            onClick={() => setSelectedSeller(seller)}
            className={cn(subtleButtonClass, "w-full lg:w-auto")}
          >
            <Eye className="size-3.5" aria-hidden="true" />
            View
          </button>

          {seller.status === "approved" ? (
            <>
              <button
                type="button"
                onClick={() => setSuspendTarget(seller)}
                className={cn(subtleButtonClass, "w-full lg:w-auto")}
              >
                <Ban className="size-3.5" aria-hidden="true" />
                Suspend
              </button>
              <button
                type="button"
                onClick={() => setBanTarget(seller)}
                className={cn(subtleButtonClass, "w-full lg:w-auto")}
              >
                <X className="size-3.5" aria-hidden="true" />
                Ban
              </button>
            </>
          ) : null}

          {seller.status === "suspended" ? (
            <button
              type="button"
              onClick={() => setApproveTarget(seller)}
              className={cn(subtleButtonClass, "w-full lg:w-auto")}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reinstate
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Marketplace partners"
        title="Sellers"
        description="Review applications, approve new storefronts and keep an eye on active sellers."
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
          title="We couldn't load sellers"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <DemoDataNotice
            show={Boolean(current?.isMock)}
            message="Preview data — the admin sellers API isn't connected yet, so these applications and storefronts use sample data from src/lib/mock. Approve, reject, suspend and ban actions work on the sample set."
          />

          <div
            role="tablist"
            aria-label="Filter sellers by status"
            className="flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_14px_40px_-34px_rgba(11,23,69,0.4)]"
          >
            {TABS.map((entry) => (
              <button
                key={entry.value}
                type="button"
                role="tab"
                aria-selected={tab === entry.value}
                onClick={() => setTab(entry.value)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100",
                  tab === entry.value
                    ? "bg-brand-600 text-white shadow-md shadow-brand-600/20"
                    : "text-slate-600 hover:bg-slate-100 hover:text-ink",
                )}
              >
                {entry.label}
                <span
                  className={cn(
                    "grid min-w-5 place-items-center rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                    tab === entry.value
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500",
                  )}
                >
                  {counts[entry.value]}
                </span>
              </button>
            ))}
          </div>

          {tab === "pending" ? (
            loading ? (
              <div className="space-y-4" aria-busy="true" aria-label="Loading applications">
                {[0, 1].map((item) => (
                  <div
                    key={item}
                    className={cn(panelClass, "overflow-hidden p-5")}
                  >
                    <div className="flex gap-4">
                      <span className="h-28 w-40 animate-pulse rounded-2xl bg-slate-100" />
                      <div className="flex-1 space-y-3">
                        <span className="block h-4 w-40 animate-pulse rounded-full bg-slate-100" />
                        <span className="block h-3 w-full animate-pulse rounded-full bg-slate-100" />
                        <span className="block h-3 w-3/4 animate-pulse rounded-full bg-slate-100" />
                        <span className="block h-9 w-52 animate-pulse rounded-full bg-slate-100" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Store}
                title={EMPTY_COPY.pending.title}
                description={EMPTY_COPY.pending.description}
              />
            ) : (
              <div className="space-y-4">
                {filtered.map((seller) => (
                  <article
                    key={seller.id}
                    className={cn(panelClass, "overflow-hidden")}
                  >
                    <div className="flex flex-col sm:flex-row">
                      <button
                        type="button"
                        onClick={() => setSelectedSeller(seller)}
                        className="group relative block h-48 w-full shrink-0 overflow-hidden bg-slate-100 text-left sm:h-auto sm:w-56"
                        aria-label={`Preview ${seller.businessName} document`}
                      >
                        <DocumentPreview
                          url={seller.documentUrl}
                          title={seller.businessName}
                          className="size-full rounded-none ring-0"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-brand-950/60 px-3 py-2 text-[11px] font-semibold text-white transition group-hover:bg-brand-950/70">
                          View submitted document
                        </span>
                      </button>

                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="text-base font-semibold tracking-[-0.02em] text-ink">
                              {seller.businessName}
                            </h3>
                            <p className="mt-0.5 break-all text-xs text-slate-400">
                              {seller.name} · {seller.email}
                            </p>
                          </div>
                          <StatusBadge status={seller.status} kind="seller" />
                        </div>

                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
                          {seller.businessDescription}
                        </p>

                        <p className="mt-3 text-[11px] text-slate-400">
                          Submitted {formatDate(seller.submittedAt)}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setApproveTarget(seller)}
                            className={APPROVE_BUTTON_CLASS}
                          >
                            <Check className="size-3.5" aria-hidden="true" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => openReject(seller)}
                            className={REJECT_BUTTON_CLASS}
                          >
                            <X className="size-3.5" aria-hidden="true" />
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedSeller(seller)}
                            className={subtleButtonClass}
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            View details
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : (
            <DataTable<AdminSeller>
              columns={columns}
              rows={filtered}
              getRowKey={(seller) => seller.id}
              loading={loading}
              skeletonRows={5}
              emptyState={
                <EmptyState
                  icon={Store}
                  title={EMPTY_COPY[tab].title}
                  description={EMPTY_COPY[tab].description}
                />
              }
            />
          )}
        </>
      )}

      <SideDrawer
        open={Boolean(selectedSeller)}
        onClose={() => setSelectedSeller(null)}
        title={selectedSeller?.businessName ?? "Seller details"}
        description={selectedSeller?.name}
        footer={
          <button
            type="button"
            onClick={() => setSelectedSeller(null)}
            className={cn(secondaryButtonClass, "w-full sm:w-auto")}
          >
            Close
          </button>
        }
      >
        {selectedSeller ? <SellerDetails seller={selectedSeller} /> : null}
      </SideDrawer>

      <ConfirmDialog
        open={Boolean(approveTarget)}
        onOpenChange={(open) => {
          if (!open) setApproveTarget(null);
        }}
        title={`Approve ${approveTarget?.businessName ?? "this seller"}?`}
        description="The applicant will get seller access and their storefront will go live. Make sure the submitted document and business details look correct first."
        confirmLabel="Approve seller"
        onConfirm={runApprove}
      />

      <ConfirmDialog
        open={Boolean(suspendTarget)}
        onOpenChange={(open) => {
          if (!open) setSuspendTarget(null);
        }}
        title={`Suspend ${suspendTarget?.businessName ?? "this seller"}?`}
        description="The storefront will be hidden from the marketplace and the seller won't be able to create new listings. You can reinstate them later."
        confirmLabel="Suspend seller"
        variant="danger"
        onConfirm={runSuspend}
      />

      <ConfirmDialog
        open={Boolean(banTarget)}
        onOpenChange={(open) => {
          if (!open) setBanTarget(null);
        }}
        title={`Ban ${banTarget?.businessName ?? "this seller"}?`}
        description="This bans the seller's linked user account and suspends the storefront. They will be signed out and blocked from signing in until unbanned."
        confirmLabel="Ban seller"
        variant="danger"
        onConfirm={runBan}
      />

      <Modal
        open={Boolean(rejectTarget)}
        onClose={closeReject}
        title={`Reject ${rejectTarget?.businessName ?? "application"}`}
        description="Tell the applicant what needs to change before they can re-apply."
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
              {rejecting ? "Rejecting…" : "Reject application"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
            <p className="text-xs font-semibold text-ink">
              {rejectTarget?.name}
            </p>
            <p className="mt-0.5 break-all text-xs text-slate-500">
              {rejectTarget?.email}
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              Submitted {rejectTarget ? formatDate(rejectTarget.submittedAt) : ""}
            </p>
          </div>

          <TextAreaField
            id="seller-rejection-reason"
            label="Reason for rejection"
            required
            rows={4}
            value={rejectReason}
            onChange={(event) => {
              setRejectReason(event.target.value);
              if (rejectError) setRejectError(undefined);
            }}
            error={rejectError}
            placeholder="For example: the trade document was unreadable, or the business details couldn't be verified."
            hint="This reason is shared with the applicant so they can fix the issue and re-apply."
          />
        </div>
      </Modal>
    </div>
  );
}

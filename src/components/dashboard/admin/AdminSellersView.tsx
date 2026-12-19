"use client";

import {
  Check,
  ExternalLink,
  Eye,
  FileText,
  RefreshCw,
  Store,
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
import Modal from "@/components/dashboard/Modal";
import PageHeader from "@/components/dashboard/PageHeader";
import SideDrawer from "@/components/dashboard/SideDrawer";
import StatusBadge from "@/components/dashboard/StatusBadge";
import UserAvatar from "@/components/dashboard/UserAvatar";
import {
  dangerButtonClass,
  secondaryButtonClass,
  subtleButtonClass,
  textLinkClass,
} from "@/components/dashboard/styles";
import DocumentPreview from "@/components/dashboard/admin/DocumentPreview";
import {
  approveSeller,
  getSellers,
  rejectSeller,
  type SellerRow,
  type SellerRowStatus,
} from "@/lib/services/admin";
import { cn, formatDate } from "@/lib/format";

const APPROVE_BUTTON_CLASS =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-100 disabled:pointer-events-none disabled:opacity-60";

const REJECT_BUTTON_CLASS =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100 disabled:pointer-events-none disabled:opacity-60";

type SellerTab = "all" | SellerRowStatus;

const TABS: Array<{ value: SellerTab; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const EMPTY_COPY: Record<SellerTab, { title: string; description: string }> = {
  all: {
    title: "No sellers yet",
    description:
      "Seller accounts and applications will appear here once they are created.",
  },
  pending: {
    title: "No pending applications",
    description:
      "New seller applications will appear here as soon as they are submitted.",
  },
  approved: {
    title: "No approved sellers",
    description:
      "Approved storefronts will appear here once applications pass review.",
  },
  rejected: {
    title: "No rejected applications",
    description:
      "Applications that don't meet the marketplace requirements will be listed here.",
  },
};

function sourceLabel(source: SellerRow["source"]): string {
  return source === "registration"
    ? "Signed up as seller"
    : "Applied from account";
}

type SellersResult = {
  key: string;
  data: SellerRow[];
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

function SellerDetails({ seller }: { seller: SellerRow }) {
  const displayName = seller.businessName || seller.name;

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <UserAvatar name={seller.name} image={seller.image} size="lg" />
        <div className="min-w-0 pt-0.5">
          <h3 className="text-lg font-semibold tracking-[-0.02em] text-ink">
            {displayName}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">{seller.name}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={seller.sellerStatus} kind="seller" />
            <span className="text-[11px] text-slate-400">
              {sourceLabel(seller.source)} · {formatDate(seller.createdAt)}
            </span>
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-ink">Business description</h4>
        <p className="mt-2 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-600">
          {seller.businessDescription || "No business description provided."}
        </p>
      </div>

      <div>
        <h4 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <FileText className="size-4 text-slate-400" aria-hidden="true" />
          Submitted document
        </h4>
        {seller.nidOrDocument ? (
          <>
            <a
              href={seller.nidOrDocument}
              target="_blank"
              rel="noreferrer"
              className="mt-3 block overflow-hidden rounded-2xl"
              aria-label={`Open ${displayName} document in a new tab`}
            >
              <DocumentPreview
                url={seller.nidOrDocument}
                title={displayName}
                className="h-48 w-full"
              />
            </a>
            <a
              href={seller.nidOrDocument}
              target="_blank"
              rel="noreferrer"
              className={cn(textLinkClass, "mt-3")}
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              Open full size
            </a>
          </>
        ) : (
          <DocumentPreview
            url={null}
            title={displayName}
            className="mt-3 h-32 w-full"
          />
        )}
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
        <DetailRow label="Email" value={seller.email} />
        <DetailRow label="Phone" value={seller.phone || "Not provided"} />
        <DetailRow label="Source" value={sourceLabel(seller.source)} />
        <DetailRow label="Submitted" value={formatDate(seller.createdAt)} />
        {seller.isBanned ? (
          <DetailRow label="Account" value="Banned" />
        ) : null}
        {seller.applicationId ? (
          <div className="col-span-2">
            <DetailRow label="Application ID" value={seller.applicationId} />
          </div>
        ) : null}
      </dl>
    </div>
  );
}

export default function AdminSellersView() {
  const [tab, setTab] = useState<SellerTab>("pending");
  const [reloadKey, setReloadKey] = useState(0);

  const [result, setResult] = useState<SellersResult | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState<{ key: string; message: string } | null>(
    null,
  );

  const [selectedSeller, setSelectedSeller] = useState<SellerRow | null>(null);
  const [approveTarget, setApproveTarget] = useState<SellerRow | null>(null);
  const [rejectTarget, setRejectTarget] = useState<SellerRow | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejecting, setRejecting] = useState(false);

  const requestKey = `${tab}|${reloadKey}`;
  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const status = tab === "all" ? undefined : tab;

      try {
        const [rows, pendingRows] = await Promise.all([
          getSellers(status),
          tab === "pending"
            ? Promise.resolve(null)
            : getSellers("pending").catch(() => null),
        ]);

        if (cancelled) return;

        setResult({ key: requestKey, data: rows });
        if (tab === "pending") {
          setPendingCount(rows.length);
        } else if (pendingRows) {
          setPendingCount(pendingRows.length);
        }
        setError(null);
      } catch (caught: unknown) {
        if (cancelled) return;
        setError({
          key: requestKey,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load sellers right now. Please try again.",
        });
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [requestKey, tab]);

  const sellers = current?.data ?? [];

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  function retry() {
    setError(null);
    refresh();
  }

  function openReject(seller: SellerRow) {
    setRejectTarget(seller);
    setRejectReason("");
  }

  function closeReject() {
    if (rejecting) return;
    setRejectTarget(null);
    setRejectReason("");
  }

  async function submitReject() {
    if (!rejectTarget || rejecting) return;

    const reason = rejectReason.trim().slice(0, 300);
    setRejecting(true);

    try {
      await rejectSeller(rejectTarget.userId, reason || undefined);
      toast.success(
        `${rejectTarget.businessName || rejectTarget.name} application rejected.`,
      );
      if (selectedSeller?.userId === rejectTarget.userId) {
        setSelectedSeller(null);
      }
      setRejectTarget(null);
      setRejectReason("");
      refresh();
    } catch (caught: unknown) {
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

    await approveSeller(approveTarget.userId);
    toast.success(
      `${approveTarget.businessName || approveTarget.name} is now an approved seller.`,
    );
    if (selectedSeller?.userId === approveTarget.userId) {
      setSelectedSeller(null);
    }
    refresh();
  }

  const columns: DataTableColumn<SellerRow>[] = [
    {
      key: "seller",
      header: "Seller",
      mobile: "primary",
      cell: (seller) => (
        <div className="flex items-center gap-3">
          <UserAvatar name={seller.name} image={seller.image} size="md" />
          <div className="min-w-0">
            <p className="line-clamp-1 text-sm font-semibold text-ink">
              {seller.name}
            </p>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
              {seller.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "business",
      header: "Business",
      mobileLabel: "Business",
      cell: (seller) => (
        <span className="line-clamp-1 text-sm text-slate-700">
          {seller.businessName || "—"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      mobileLabel: "Status",
      cell: (seller) => (
        <StatusBadge status={seller.sellerStatus} kind="seller" />
      ),
    },
    {
      key: "source",
      header: "Source",
      mobileLabel: "Source",
      cell: (seller) => (
        <span className="text-xs text-slate-500">
          {sourceLabel(seller.source)}
        </span>
      ),
    },
    {
      key: "submitted",
      header: "Submitted",
      mobileLabel: "Submitted",
      cell: (seller) => (
        <span className="whitespace-nowrap text-xs text-slate-500">
          {formatDate(seller.createdAt)}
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
            Review
          </button>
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
          retryLabel="Retry"
        />
      ) : (
        <>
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
                {entry.value === "pending" ? (
                  <span
                    className={cn(
                      "grid min-w-5 place-items-center rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                      tab === entry.value
                        ? "bg-white/20 text-white"
                        : "bg-amber-50 text-amber-700",
                    )}
                  >
                    {pendingCount}
                  </span>
                ) : null}
              </button>
            ))}
          </div>

          <DataTable<SellerRow>
            columns={columns}
            rows={sellers}
            getRowKey={(seller) => seller.userId}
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
        </>
      )}

      <SideDrawer
        open={Boolean(selectedSeller)}
        onClose={() => setSelectedSeller(null)}
        title={selectedSeller?.businessName || selectedSeller?.name || "Seller details"}
        description={selectedSeller?.email}
        footer={
          selectedSeller ? (
            <>
              {selectedSeller.sellerStatus === "pending" ? (
                <>
                  <button
                    type="button"
                    onClick={() => openReject(selectedSeller)}
                    className={cn(REJECT_BUTTON_CLASS, "w-full sm:w-auto")}
                  >
                    <X className="size-4" aria-hidden="true" />
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => setApproveTarget(selectedSeller)}
                    className={cn(APPROVE_BUTTON_CLASS, "w-full sm:w-auto")}
                  >
                    <Check className="size-4" aria-hidden="true" />
                    Approve
                  </button>
                </>
              ) : null}
              <button
                type="button"
                onClick={() => setSelectedSeller(null)}
                className={cn(secondaryButtonClass, "w-full sm:w-auto")}
              >
                Close
              </button>
            </>
          ) : undefined
        }
      >
        {selectedSeller ? <SellerDetails seller={selectedSeller} /> : null}
      </SideDrawer>

      <ConfirmDialog
        open={Boolean(approveTarget)}
        onOpenChange={(open) => {
          if (!open) setApproveTarget(null);
        }}
        title={`Approve ${approveTarget?.businessName || approveTarget?.name || "this seller"}?`}
        description="The applicant will get seller access and their storefront will go live. Make sure the submitted document and business details look correct first."
        confirmLabel="Approve seller"
        onConfirm={runApprove}
      />

      <Modal
        open={Boolean(rejectTarget)}
        onClose={closeReject}
        title={`Reject ${rejectTarget?.businessName || rejectTarget?.name || "application"}`}
        description="Optionally tell the applicant why their application was rejected."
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
              Submitted{" "}
              {rejectTarget ? formatDate(rejectTarget.createdAt) : ""}
            </p>
          </div>

          <div>
            <TextAreaField
              id="seller-rejection-reason"
              label="Reason for rejection"
              rows={4}
              maxLength={300}
              value={rejectReason}
              onChange={(event) =>
                setRejectReason(event.target.value.slice(0, 300))
              }
              placeholder="For example: the trade document was unreadable, or the business details couldn't be verified."
              hint="Optional. This reason is shared with the applicant."
            />
            <p className="mt-1 text-right text-[11px] text-slate-400">
              {rejectReason.length}/300
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}

"use client";

import {
  Ban,
  Eye,
  Package,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Users,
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
import ListingThumb from "@/components/dashboard/ListingThumb";
import PageHeader from "@/components/dashboard/PageHeader";
import Pagination from "@/components/dashboard/Pagination";
import SearchFilterBar, {
  type SearchFilterSelect,
} from "@/components/dashboard/SearchFilterBar";
import SideDrawer from "@/components/dashboard/SideDrawer";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Skeleton } from "@/components/dashboard/TableSkeleton";
import UserAvatar from "@/components/dashboard/UserAvatar";
import {
  panelClass,
  secondaryButtonClass,
  subtleButtonClass,
} from "@/components/dashboard/styles";
import {
  AccountStatusBadge,
  RoleBadge,
} from "@/components/dashboard/admin/AdminBadges";
import {
  banAdminUser,
  getAdminUserDetail,
  getAdminUsers,
  promoteAdminUser,
  unbanAdminUser,
} from "@/lib/services/admin";
import { cn, formatBDT, formatDate, shortOrderId } from "@/lib/format";
import type {
  AdminRole,
  AdminUser,
  AdminUserDetail,
  PaginatedAdminUsers,
} from "@/lib/types/admin";

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 350;

type UserActionType = "ban" | "unban" | "promote";

type UserAction = {
  type: UserActionType;
  user: AdminUser;
};

type UsersResult = {
  key: string;
  data: PaginatedAdminUsers;
};

type DetailResult = {
  key: string;
  data: AdminUserDetail;
};

const ROLE_OPTIONS: Array<{ label: string; value: AdminRole | "all" }> = [
  { label: "All roles", value: "all" },
  { label: "Buyers", value: "user" },
  { label: "Sellers", value: "seller" },
];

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

function UserDetails({ detail }: { detail: AdminUserDetail }) {
  const { user, orders } = detail;

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <UserAvatar name={user.name} image={user.image} size="xl" />
        <div className="min-w-0 pt-1">
          <h3 className="text-lg font-semibold tracking-[-0.02em] text-ink">
            {user.name}
          </h3>
          <p className="mt-0.5 break-all text-xs text-slate-500">
            {user.email}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <RoleBadge role={user.role} />
            <AccountStatusBadge banned={user.isBanned} />
            {user.sellerStatus ? (
              <StatusBadge status={user.sellerStatus} kind="seller" />
            ) : null}
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
        <DetailRow label="Joined" value={formatDate(user.joinedAt)} />
        <DetailRow
          label="Orders"
          value={orders.length.toLocaleString("en-US")}
        />
        <DetailRow label="Phone" value={user.phone || "Not provided"} />
        <DetailRow
          label="User ID"
          value={
            <span className="break-all font-mono text-xs">{user.id}</span>
          }
        />
        <div className="col-span-2">
          <DetailRow
            label="Address"
            value={user.address || "No address on file"}
          />
        </div>
      </dl>

      <div>
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-sm font-semibold text-ink">Orders</h4>
          <span className="text-[11px] text-slate-400">
            {orders.length.toLocaleString("en-US")} total
          </span>
        </div>

        {orders.length > 0 ? (
          <ul className="mt-3 divide-y divide-slate-100">
            {orders.map((order) => (
              <li key={order.id} className="py-3 first:pt-1 last:pb-0">
                <div className="flex items-start gap-3">
                  <ListingThumb
                    image={order.listingImage}
                    title={order.listingTitle}
                    className="size-11 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold text-ink">
                      {order.listingTitle}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {shortOrderId(order.id)} · {formatDate(order.createdAt)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-ink">
                        {formatBDT(order.amount)}
                      </span>
                      <StatusBadge
                        status={order.paymentStatus}
                        kind="payment"
                      />
                      <StatusBadge status={order.status} kind="order" />
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            compact
            icon={Package}
            title="No orders yet"
            description="Orders and sales linked to this account will appear here."
            className="mt-3"
          />
        )}
      </div>
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading user details">
      <div className="flex items-start gap-4">
        <Skeleton className="size-20 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2 pt-1">
          <Skeleton className="h-5 w-40 rounded-lg" />
          <Skeleton className="h-3 w-52" />
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-16" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-2.5 w-14" />
            <Skeleton className="h-3.5 w-24" />
          </div>
        ))}
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-24" />
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex items-center gap-3">
            <Skeleton className="size-11 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminUsersView() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<AdminRole | "all">("all");
  const [bannedOnly, setBannedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [detailResult, setDetailResult] = useState<DetailResult | null>(null);
  const [detailError, setDetailError] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const [detailReloadKey, setDetailReloadKey] = useState(0);
  const [pendingAction, setPendingAction] = useState<UserAction | null>(null);

  const [result, setResult] = useState<UsersResult | null>(null);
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

  const requestKey = `${page}|${search}|${role}|${bannedOnly}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getAdminUsers({
      search,
      role,
      banned: bannedOnly,
      page,
      limit: PAGE_SIZE,
    })
      .then((response) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          data: response.data,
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
              : "We couldn't load users right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, search, role, bannedOnly, page]);

  const selectedUserId = selectedUser?.id ?? null;
  const detailKey = selectedUserId
    ? `${selectedUserId}|${detailReloadKey}`
    : null;

  useEffect(() => {
    if (!selectedUserId) return;
    let cancelled = false;
    const key = `${selectedUserId}|${detailReloadKey}`;

    getAdminUserDetail(selectedUserId)
      .then((response) => {
        if (cancelled) return;
        setDetailResult({ key, data: response.data });
        setDetailError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setDetailError({
          key,
          message:
            caught instanceof Error && caught.message
              ? caught.message
              : "We couldn't load this user's details. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [selectedUserId, detailReloadKey]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  const users = current?.data.data ?? [];
  const pagination = current?.data.pagination ?? null;
  const totalPages =
    pagination?.totalPages ??
    Math.max(1, Math.ceil((pagination?.total ?? 0) / PAGE_SIZE));
  const hasActiveFilters = Boolean(search) || role !== "all" || bannedOnly;

  const detailLoading =
    Boolean(detailKey) &&
    detailResult?.key !== detailKey &&
    detailError?.key !== detailKey;
  const detailCurrent =
    detailKey && detailResult?.key === detailKey ? detailResult.data : null;
  const detailErrorMessage =
    detailKey && detailError?.key === detailKey ? detailError.message : null;
  const drawerUser = detailCurrent?.user ?? selectedUser;

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setRole("all");
    setBannedOnly(false);
    setPage(1);
  }

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  function retry() {
    setError(null);
    refresh();
  }

  function openUser(user: AdminUser) {
    setSelectedUser(user);
    setDetailError(null);
  }

  function closeDrawer() {
    setSelectedUser(null);
    setDetailError(null);
  }

  function retryDetail() {
    setDetailError(null);
    setDetailReloadKey((value) => value + 1);
  }

  const roleFilter: SearchFilterSelect = {
    id: "admin-user-role",
    label: "Filter users by role",
    value: role,
    onChange: (value) => {
      setRole(value as AdminRole | "all");
      setPage(1);
    },
    options: ROLE_OPTIONS,
    className: "lg:w-40",
  };

  const columns: DataTableColumn<AdminUser>[] = [
    {
      key: "user",
      header: "User",
      mobile: "primary",
      cell: (user) => (
        <div className="flex items-center gap-3">
          <UserAvatar name={user.name} image={user.image} size="md" />
          <div className="min-w-0">
            <p className="line-clamp-1 text-sm font-semibold text-ink">
              {user.name}
            </p>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
              {user.email}
            </p>
            <p className="mt-1 text-[11px] text-slate-400 lg:hidden">
              Joined {formatDate(user.joinedAt)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      mobileLabel: "Role",
      cell: (user) => <RoleBadge role={user.role} />,
    },
    {
      key: "account",
      header: "Account",
      mobileLabel: "Account",
      cell: (user) => <AccountStatusBadge banned={user.isBanned} />,
    },
    {
      key: "phone",
      header: "Phone",
      mobileLabel: "Phone",
      cell: (user) => (
        <span className="whitespace-nowrap text-xs text-slate-500">
          {user.phone || "—"}
        </span>
      ),
    },
    {
      key: "joined",
      header: "Joined",
      mobile: "hidden",
      cell: (user) => (
        <span className="whitespace-nowrap text-xs text-slate-500">
          {formatDate(user.joinedAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "full",
      className: "text-right",
      headerClassName: "text-right",
      cell: (user) => (
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <button
            type="button"
            onClick={() => openUser(user)}
            className={cn(subtleButtonClass, "w-full lg:w-auto")}
          >
            <Eye className="size-3.5" aria-hidden="true" />
            View details
          </button>

          {user.isBanned ? (
            <button
              type="button"
              onClick={() => setPendingAction({ type: "unban", user })}
              className={cn(subtleButtonClass, "w-full lg:w-auto")}
            >
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Unban
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPendingAction({ type: "ban", user })}
              className={cn(subtleButtonClass, "w-full lg:w-auto")}
            >
              <Ban className="size-3.5" aria-hidden="true" />
              Ban
            </button>
          )}

          {user.role === "user" ? (
            <button
              type="button"
              onClick={() => setPendingAction({ type: "promote", user })}
              className={cn(subtleButtonClass, "w-full lg:w-auto")}
            >
              <UserRound className="size-3.5" aria-hidden="true" />
              Promote
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  const actionCopy = pendingAction
    ? pendingAction.type === "ban"
      ? {
          title: `Ban ${pendingAction.user.name}?`,
          description: `${pendingAction.user.name} will be signed out and won't be able to access Bechedaw.com until the account is unbanned. Their listings and order history are kept.`,
          confirmLabel: "Ban user",
          variant: "danger" as const,
        }
      : pendingAction.type === "unban"
        ? {
            title: `Unban ${pendingAction.user.name}?`,
            description: `${pendingAction.user.name} will be able to sign in and use the marketplace again. Make sure any unresolved issue has been handled first.`,
            confirmLabel: "Unban user",
            variant: "default" as const,
          }
        : {
            title: `Promote ${pendingAction.user.name} to seller?`,
            description: `${pendingAction.user.name} will get seller access and an approved storefront. They can start creating listings right away.`,
            confirmLabel: "Promote to seller",
            variant: "default" as const,
          }
    : null;

  async function runAction() {
    if (!pendingAction) return;
    const { type, user } = pendingAction;

    if (type === "ban") {
      const response = await banAdminUser(user.id);
      toast.success(response.message || `${user.name} has been banned.`);
    } else if (type === "unban") {
      const response = await unbanAdminUser(user.id);
      toast.success(response.message || `${user.name} can sign in again.`);
    } else {
      const response = await promoteAdminUser(user.id);
      toast.success(response.message || `${user.name} is now a seller.`);
    }

    if (selectedUser?.id === user.id) {
      setDetailReloadKey((value) => value + 1);
    }
    refresh();
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Community"
        title="Users"
        description="Search community members, review their activity and manage account access from one place."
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
          title="We couldn't load users"
          message={errorMessage}
          onRetry={retry}
        />
      ) : (
        <>
          <SearchFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchLabel="Search users"
            searchPlaceholder="Search by name or email…"
            filters={[roleFilter]}
            actions={
              <>
                <button
                  type="button"
                  role="switch"
                  aria-checked={bannedOnly}
                  onClick={() => {
                    setBannedOnly((value) => !value);
                    setPage(1);
                  }}
                  className={cn(
                    "inline-flex h-11 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100",
                    bannedOnly
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : "border-slate-200 bg-slate-50/70 text-slate-600 hover:bg-slate-100",
                  )}
                >
                  <Ban className="size-3.5" aria-hidden="true" />
                  Banned only
                </button>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className={cn(subtleButtonClass, "h-11 px-4")}
                  >
                    <X className="size-3.5" aria-hidden="true" />
                    Clear
                  </button>
                ) : null}
              </>
            }
          />

          <DataTable<AdminUser>
            columns={columns}
            rows={users}
            getRowKey={(user) => user.id}
            loading={loading}
            skeletonRows={PAGE_SIZE}
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  icon={Users}
                  title="No users match your filters"
                  description={
                    search
                      ? `We couldn't find any accounts matching “${search}”. Try a different name, email or filter.`
                      : "There are no users matching the selected role and account status right now."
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
                  icon={Users}
                  title="No users yet"
                  description="New community members will appear here after they create an account."
                />
              )
            }
            footer={
              !loading && current && users.length > 0 && pagination ? (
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

          <p
            className={cn(
              panelClass,
              "px-4 py-3 text-[11px] leading-relaxed text-slate-400 sm:px-5",
            )}
          >
            Tip: promoting a buyer creates an approved storefront immediately.
            Banning keeps their order history intact while blocking sign-in.
          </p>
        </>
      )}

      <SideDrawer
        open={Boolean(selectedUser)}
        onClose={closeDrawer}
        title={drawerUser?.name ?? "User details"}
        description={drawerUser?.email}
        footer={
          <>
            <button
              type="button"
              onClick={closeDrawer}
              className={cn(secondaryButtonClass, "w-full sm:w-auto")}
            >
              Close
            </button>
            {drawerUser ? (
              drawerUser.isBanned ? (
                <button
                  type="button"
                  onClick={() =>
                    setPendingAction({ type: "unban", user: drawerUser })
                  }
                  className={cn(secondaryButtonClass, "w-full sm:w-auto")}
                >
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  Unban
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setPendingAction({ type: "ban", user: drawerUser })
                  }
                  className={cn(secondaryButtonClass, "w-full sm:w-auto")}
                >
                  <Ban className="size-4" aria-hidden="true" />
                  Ban
                </button>
              )
            ) : null}
            {drawerUser?.role === "user" ? (
              <button
                type="button"
                onClick={() =>
                  setPendingAction({ type: "promote", user: drawerUser })
                }
                className={cn(secondaryButtonClass, "w-full sm:w-auto")}
              >
                <UserRound className="size-4" aria-hidden="true" />
                Promote to seller
              </button>
            ) : null}
          </>
        }
      >
        {detailLoading ? (
          <DetailsSkeleton />
        ) : detailErrorMessage ? (
          <ErrorState
            title="We couldn't load this user"
            message={detailErrorMessage}
            onRetry={retryDetail}
          />
        ) : detailCurrent ? (
          <UserDetails detail={detailCurrent} />
        ) : null}
      </SideDrawer>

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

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
import DemoDataNotice from "@/components/dashboard/DemoDataNotice";
import EmptyState from "@/components/dashboard/EmptyState";
import ErrorState from "@/components/dashboard/ErrorState";
import ListingThumb from "@/components/dashboard/ListingThumb";
import PageHeader from "@/components/dashboard/PageHeader";
import Pagination from "@/components/dashboard/Pagination";
import SearchFilterBar from "@/components/dashboard/SearchFilterBar";
import SideDrawer from "@/components/dashboard/SideDrawer";
import StatusBadge from "@/components/dashboard/StatusBadge";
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
  getAdminUsers,
  promoteAdminUser,
  unbanAdminUser,
} from "@/lib/services/admin";
import { cn, formatBDT, formatDate, shortOrderId } from "@/lib/format";
import type {
  AdminUser,
  PaginatedAdminUsers,
} from "@/lib/types/admin";

const PAGE_SIZE = 8;
const SEARCH_DEBOUNCE_MS = 350;

type UserActionType = "ban" | "unban" | "promote";

type UserAction = {
  type: UserActionType;
  user: AdminUser;
};

type UsersResult = {
  key: string;
  data: PaginatedAdminUsers;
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

function UserDetails({ user }: { user: AdminUser }) {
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
          value={(user.orderCount ?? 0).toLocaleString("en-US")}
        />
        <DetailRow label="Phone" value={user.phone ?? "Not provided"} />
        <DetailRow
          label="Lifetime spend"
          value={formatBDT(user.totalSpent ?? 0)}
        />
        <div className="col-span-2">
          <DetailRow
            label="Address"
            value={user.address ?? "No address on file"}
          />
        </div>
      </dl>

      <div>
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-sm font-semibold text-ink">Recent orders</h4>
          <span className="text-[11px] text-slate-400">
            {(user.orderCount ?? 0).toLocaleString("en-US")} total
          </span>
        </div>

        {user.orders && user.orders.length > 0 ? (
          <ul className="mt-3 divide-y divide-slate-100">
            {user.orders.map((order) => (
              <li key={order.id} className="py-3 first:pt-1 last:pb-0">
                <div className="flex items-start gap-3">
                  <ListingThumb
                    image={order.listing.image}
                    title={order.listing.title}
                    className="size-11 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold text-ink">
                      {order.listing.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {shortOrderId(order.id, order.orderNumber)} ·{" "}
                      {formatDate(order.createdAt)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-ink">
                        {formatBDT(order.amount)}
                      </span>
                      <StatusBadge
                        status={order.paymentStatus}
                        kind="payment"
                      />
                      <StatusBadge status={order.orderStatus} kind="order" />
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

export default function AdminUsersView() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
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

  const requestKey = `${page}|${search}|${reloadKey}`;

  useEffect(() => {
    let cancelled = false;

    getAdminUsers({ search, page, limit: PAGE_SIZE })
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
              : "We couldn't load users right now. Please try again.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, search, page]);

  const loading = result?.key !== requestKey && error?.key !== requestKey;
  const current = result?.key === requestKey ? result : null;
  const errorMessage = error?.key === requestKey ? error.message : null;

  const users = current?.data.data ?? [];
  const pagination = current?.data.pagination ?? null;
  const totalPages =
    pagination?.totalPages ??
    Math.max(1, Math.ceil((pagination?.total ?? 0) / PAGE_SIZE));
  const hasSearch = Boolean(search);

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setPage(1);
  }

  function refresh() {
    setReloadKey((value) => value + 1);
  }

  function retry() {
    setError(null);
    refresh();
  }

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
      key: "orders",
      header: "Orders",
      mobileLabel: "Orders",
      cell: (user) => (
        <span className="text-sm font-semibold text-ink">
          {(user.orderCount ?? 0).toLocaleString("en-US")}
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
            onClick={() => setSelectedUser(user)}
            className={cn(subtleButtonClass, "w-full lg:w-auto")}
          >
            <Eye className="size-3.5" aria-hidden="true" />
            View details
          </button>

          {user.role !== "admin" ? (
            user.isBanned ? (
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
            )
          ) : null}

          {user.role === "user" && !user.isBanned ? (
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
      await banAdminUser(user.id);
      toast.success(`${user.name} has been banned.`);
    } else if (type === "unban") {
      await unbanAdminUser(user.id);
      toast.success(`${user.name} can sign in again.`);
    } else {
      await promoteAdminUser(user.id);
      toast.success(`${user.name} is now a seller.`);
    }

    if (selectedUser?.id === user.id) setSelectedUser(null);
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
          <DemoDataNotice
            show={Boolean(current?.isMock)}
            message="Preview data — the admin users API isn't connected yet, so this list uses sample accounts from src/lib/mock. Search, pagination and account actions work on the sample set."
          />

          <SearchFilterBar
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            searchLabel="Search users"
            searchPlaceholder="Search by name or email…"
            actions={
              hasSearch ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className={cn(subtleButtonClass, "h-11 px-4")}
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Clear search
                </button>
              ) : undefined
            }
          />

          <DataTable<AdminUser>
            columns={columns}
            rows={users}
            getRowKey={(user) => user.id}
            loading={loading}
            skeletonRows={PAGE_SIZE}
            emptyState={
              hasSearch ? (
                <EmptyState
                  icon={Users}
                  title="No users match your search"
                  description={`We couldn't find any accounts matching “${search}”. Try a different name or email address.`}
                  action={
                    <button
                      type="button"
                      onClick={clearFilters}
                      className={secondaryButtonClass}
                    >
                      <X className="size-4" aria-hidden="true" />
                      Clear search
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
        onClose={() => setSelectedUser(null)}
        title={selectedUser?.name ?? "User details"}
        description={selectedUser?.email}
        footer={
          <button
            type="button"
            onClick={() => setSelectedUser(null)}
            className={cn(secondaryButtonClass, "w-full sm:w-auto")}
          >
            Close
          </button>
        }
      >
        {selectedUser ? <UserDetails user={selectedUser} /> : null}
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

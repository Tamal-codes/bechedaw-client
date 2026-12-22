"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  BellOff,
  Check,
  CircleDollarSign,
  Heart,
  LoaderCircle,
  Package,
  RefreshCw,
  ShieldCheck,
  Star,
  Store,
  type LucideIcon,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { cn, formatRelativeTime } from "@/lib/format";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type NotificationItem,
} from "@/lib/services/notifications";

const POLL_INTERVAL_MS = 60_000;
const MAX_VISIBLE_NOTIFICATIONS = 10;

type NotificationBellProps = {
  className?: string;
  buttonClassName?: string;
  panelClassName?: string;
};

const DEFAULT_BUTTON_CLASS =
  "relative grid size-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100";

const DEFAULT_PANEL_CLASS =
  "absolute right-0 top-full z-50 w-[min(22rem,calc(100vw-2rem))] pt-2.5";

const TYPE_META: Array<{
  keywords: string[];
  icon: LucideIcon;
  className: string;
}> = [
  {
    keywords: ["order", "shipment", "delivery"],
    icon: Package,
    className: "bg-brand-50 text-brand-600 ring-brand-100",
  },
  {
    keywords: ["wishlist", "price"],
    icon: Heart,
    className: "bg-rose-50 text-rose-600 ring-rose-100",
  },
  {
    keywords: ["review", "rating"],
    icon: Star,
    className: "bg-amber-50 text-amber-600 ring-amber-100",
  },
  {
    keywords: ["payment", "payout", "refund", "transaction"],
    icon: CircleDollarSign,
    className: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  },
  {
    keywords: ["seller", "application", "store"],
    icon: Store,
    className: "bg-violet-50 text-violet-600 ring-violet-100",
  },
  {
    keywords: ["listing", "approve", "reject", "moderation"],
    icon: ShieldCheck,
    className: "bg-sky-50 text-sky-600 ring-sky-100",
  },
];

function resolveTypeMeta(type: string) {
  const value = type.toLowerCase();
  return (
    TYPE_META.find((entry) =>
      entry.keywords.some((keyword) => value.includes(keyword)),
    ) ?? {
      icon: Bell,
      className: "bg-slate-50 text-slate-500 ring-slate-200/70",
    }
  );
}

function errorMessage(caught: unknown, fallback: string): string {
  return caught instanceof Error && caught.message ? caught.message : fallback;
}

function NotificationSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading notifications"
      className="divide-y divide-slate-100"
    >
      <span className="sr-only">Loading notifications…</span>
      {[0, 1, 2].map((item) => (
        <div key={item} className="flex gap-3 px-4 py-3.5">
          <span
            aria-hidden="true"
            className="size-9 shrink-0 animate-pulse rounded-xl bg-slate-100"
          />
          <span className="min-w-0 flex-1 space-y-2">
            <span className="block h-3 w-4/5 animate-pulse rounded-full bg-slate-100" />
            <span className="block h-2.5 w-full animate-pulse rounded-full bg-slate-100" />
            <span className="block h-2 w-16 animate-pulse rounded-full bg-slate-100" />
          </span>
        </div>
      ))}
    </div>
  );
}

export default function NotificationBell({
  className,
  buttonClassName,
  panelClassName,
}: NotificationBellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const hasDataRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function load(showLoading: boolean) {
      if (showLoading) setLoading(true);
      try {
        const result = await getNotifications();
        if (cancelled) return;
        hasDataRef.current = true;
        setNotifications(result.notifications);
        setUnreadCount(result.unreadCount);
        setError(null);
      } catch (caught: unknown) {
        if (cancelled) return;
        if (!hasDataRef.current) {
          setError(
            errorMessage(
              caught,
              "We couldn't load your notifications right now. Please try again.",
            ),
          );
        }
      } finally {
        if (!cancelled && showLoading) setLoading(false);
      }
    }

    void load(true);

    const poll = () => {
      if (document.visibilityState === "visible") {
        void load(false);
      }
    };
    const interval = window.setInterval(poll, POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", poll);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [reloadKey]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        rootRef.current &&
        !rootRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const retry = useCallback(() => {
    setError(null);
    setReloadKey((value) => value + 1);
  }, []);

  async function handleItemClick(item: NotificationItem) {
    setOpen(false);

    if (!item.isRead) {
      const previousNotifications = notifications;
      const previousUnread = unreadCount;

      setNotifications((previous) =>
        previous.map((entry) =>
          entry._id === item._id ? { ...entry, isRead: true } : entry,
        ),
      );
      setUnreadCount((value) => Math.max(0, value - 1));

      try {
        await markNotificationRead(item._id);
      } catch (caught: unknown) {
        setNotifications(previousNotifications);
        setUnreadCount(previousUnread);
        toast.error(
          errorMessage(
            caught,
            "We couldn't mark that notification as read. Please try again.",
          ),
        );
        return;
      }
    }

    const link = item.link.trim();
    if (!link) return;
    if (/^https?:\/\//i.test(link)) {
      window.location.assign(link);
    } else {
      router.push(link);
    }
  }

  async function handleMarkAll() {
    if (markingAll || !hasUnread) return;

    const previousNotifications = notifications;
    const previousUnread = unreadCount;

    setMarkingAll(true);
    setNotifications((previous) =>
      previous.map((entry) => ({ ...entry, isRead: true })),
    );
    setUnreadCount(0);

    try {
      await markAllNotificationsRead();
      toast.success("All notifications marked as read.");
    } catch (caught: unknown) {
      setNotifications(previousNotifications);
      setUnreadCount(previousUnread);
      toast.error(
        errorMessage(
          caught,
          "We couldn't mark all notifications as read. Please try again.",
        ),
      );
    } finally {
      setMarkingAll(false);
    }
  }

  const hasUnread =
    unreadCount > 0 || notifications.some((item) => !item.isRead);
  const visibleNotifications = notifications.slice(
    0,
    MAX_VISIBLE_NOTIFICATIONS,
  );

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          DEFAULT_BUTTON_CLASS,
          open && "border-brand-200 bg-brand-50 text-brand-700",
          buttonClassName,
        )}
      >
        <Bell className="size-[18px]" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute right-2 top-2 size-2 rounded-full bg-rose-500 ring-2 ring-white"
          />
        ) : null}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={cn(DEFAULT_PANEL_CLASS, panelClassName)}
          >
            <div
              role="dialog"
              aria-label="Notifications"
              className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_28px_70px_-30px_rgba(11,23,69,0.5)]"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">
                    Notifications
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {unreadCount > 0
                      ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}`
                      : "You're all caught up"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleMarkAll()}
                  disabled={!hasUnread || markingAll}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-brand-700 transition hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent"
                >
                  {markingAll ? (
                    <LoaderCircle
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Check className="size-3.5" aria-hidden="true" />
                  )}
                  Mark all as read
                </button>
              </div>

              {loading ? (
                <NotificationSkeleton />
              ) : error ? (
                <div
                  role="alert"
                  className="flex flex-col items-center px-5 py-8 text-center"
                >
                  <span className="grid size-11 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
                    <BellOff className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-xs font-semibold text-ink">
                    We couldn&apos;t load your notifications
                  </p>
                  <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-slate-500">
                    {error}
                  </p>
                  <button
                    type="button"
                    onClick={retry}
                    className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-[11px] font-semibold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
                  >
                    <RefreshCw className="size-3.5" aria-hidden="true" />
                    Retry
                  </button>
                </div>
              ) : visibleNotifications.length === 0 ? (
                <div className="flex flex-col items-center px-5 py-9 text-center">
                  <span className="grid size-11 place-items-center rounded-2xl bg-slate-50 text-slate-400 ring-1 ring-slate-200/70">
                    <BellOff className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-xs font-semibold text-ink">
                    No notifications yet
                  </p>
                  <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-slate-500">
                    Updates about your orders, wishlist and account will show
                    up here.
                  </p>
                </div>
              ) : (
                <ul className="max-h-[22rem] divide-y divide-slate-100 overflow-y-auto">
                  {visibleNotifications.map((item) => {
                    const meta = resolveTypeMeta(item.type);
                    const Icon = meta.icon;
                    return (
                      <li key={item._id}>
                        <button
                          type="button"
                          onClick={() => void handleItemClick(item)}
                          className={cn(
                            "relative flex w-full gap-3 px-4 py-3.5 text-left transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-400",
                            !item.isRead &&
                              "bg-brand-50/50 hover:bg-brand-50/70",
                          )}
                        >
                          <span
                            className={cn(
                              "grid size-9 shrink-0 place-items-center rounded-xl ring-1 ring-inset",
                              meta.className,
                            )}
                          >
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-start justify-between gap-2">
                              <span
                                className={cn(
                                  "text-xs leading-snug text-ink",
                                  item.isRead
                                    ? "font-medium"
                                    : "font-semibold",
                                )}
                              >
                                {item.title}
                              </span>
                              {!item.isRead ? (
                                <span
                                  aria-label="Unread"
                                  className="mt-1 size-1.5 shrink-0 rounded-full bg-brand-600"
                                />
                              ) : null}
                            </span>
                            {item.message ? (
                              <span className="mt-1 block text-[11px] leading-relaxed text-slate-500">
                                {item.message}
                              </span>
                            ) : null}
                            <span className="mt-1.5 block text-[10px] font-medium uppercase tracking-[0.1em] text-slate-400">
                              {formatRelativeTime(item.createdAt)}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {notifications.length > MAX_VISIBLE_NOTIFICATIONS ? (
                <p className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-center text-[11px] text-slate-400">
                  Showing your 10 most recent notifications
                </p>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

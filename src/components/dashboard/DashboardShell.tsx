"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LoaderCircle,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/ui/Logo";
import NotificationBell from "@/components/notifications/NotificationBell";
import { signOut } from "@/lib/auth-client";
import {
  getRoleHome,
  ROLE_LABEL,
  type DashboardRole,
  type DashboardUser,
} from "@/lib/dashboard-types";
import { cn } from "@/lib/format";
import { findActiveNavItem, getHeaderTitle, getNavForRole } from "./nav-config";

const ROLE_BADGE_TONES: Record<DashboardRole, string> = {
  user: "bg-brand-50 text-brand-700 ring-brand-100",
  seller: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  admin: "bg-violet-50 text-violet-700 ring-violet-100",
};

const ROLE_WORKSPACE_LABEL: Record<DashboardRole, string> = {
  user: "Buyer workspace",
  seller: "Seller workspace",
  admin: "Admin workspace",
};

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100";

function DashboardAvatar({
  name,
  image,
  className,
}: {
  name: string;
  image?: string | null;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-600 text-xs font-semibold text-white ring-2 ring-white",
        className,
      )}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          className="size-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span aria-hidden="true">
          {name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? "")
            .join("") || "U"}
        </span>
      )}
    </span>
  );
}

export default function DashboardShell({
  user,
  children,
}: {
  user: DashboardUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  const role = user.role;
  const roleHome = getRoleHome(role);
  const navItems = getNavForRole(role);
  const activeItem = findActiveNavItem(pathname, role);
  // Only the seller workspace is replaced by the status view while an
  // application is pending/rejected; the buyer-side re-apply page keeps its
  // own "Become a Seller" header and form.
  const isSellerWorkspace =
    pathname === "/dashboard/seller" ||
    pathname.startsWith("/dashboard/seller/");
  const sellerLocked =
    role === "seller" &&
    user.sellerStatus !== "approved" &&
    isSellerWorkspace;
  const profileHref = `/dashboard/${role}/profile`;

  const pageTitle = sellerLocked ? "Seller Status" : getHeaderTitle(pathname, role);

  const crumbs: Array<{ label: string; href?: string }> = sellerLocked
    ? [{ label: "Dashboard", href: roleHome }, { label: "Seller Status" }]
    : (() => {
        const items: Array<{ label: string; href?: string }> = [
          { label: "Dashboard", href: roleHome },
        ];
        if (activeItem && activeItem.href !== roleHome) {
          items.push({
            label: activeItem.label,
            href: pathname === activeItem.href ? undefined : activeItem.href,
          });
        }
        if (pathname !== roleHome && pathname !== activeItem?.href) {
          items.push({ label: pageTitle });
        }
        return items;
      })();

  // Close the profile popover when the route changes so it never lingers.
  function closePopovers() {
    setProfileOpen(false);
  }

  useEffect(() => {
    if (!profileOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePopovers();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut();
      toast.success("You've been signed out.");
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("We couldn't sign you out. Please try again.");
      setLoggingOut(false);
    }
  }

  function handleLogoutClick() {
    closePopovers();
    setMobileOpen(false);
    void handleLogout();
  }

  function renderNav({
    isCollapsed,
    onNavigate,
  }: {
    isCollapsed: boolean;
    onNavigate?: () => void;
  }) {
    return (
      <nav
        aria-label={`${ROLE_LABEL[role]} dashboard navigation`}
        className={cn(
          "flex-1 overflow-y-auto overflow-x-hidden py-5",
          isCollapsed ? "px-3" : "px-4",
        )}
      >
        {!isCollapsed ? (
          <p className="px-3 pb-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            {ROLE_WORKSPACE_LABEL[role]}
          </p>
        ) : (
          <p className="sr-only">{ROLE_WORKSPACE_LABEL[role]}</p>
        )}
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = !sellerLocked && activeItem?.href === item.href;
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  title={isCollapsed ? item.label : undefined}
                  className={cn(
                    "group relative flex h-11 items-center rounded-2xl text-sm font-semibold transition duration-200",
                    FOCUS_RING,
                    isCollapsed ? "justify-center px-0" : "gap-3 px-3.5",
                    isActive
                      ? "bg-brand-600 text-white shadow-[0_14px_30px_-14px_rgba(29,78,245,0.85)]"
                      : "text-slate-600 hover:bg-brand-50/80 hover:text-brand-700",
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      "size-[18px] shrink-0 transition-colors",
                      isActive
                        ? "text-white"
                        : "text-slate-400 group-hover:text-brand-600",
                    )}
                  />
                  {isCollapsed ? (
                    <span className="sr-only">{item.label}</span>
                  ) : (
                    <>
                      <span className="truncate">{item.label}</span>
                      {isActive ? (
                        <ChevronRight
                          aria-hidden="true"
                          className="ml-auto size-3.5 shrink-0 text-white/70"
                        />
                      ) : null}
                    </>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  const profileMenu = (
    <div
      role="menu"
      aria-label="Account menu"
      className="absolute right-0 top-[calc(100%+0.6rem)] z-50 w-64 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2 shadow-[0_28px_70px_-30px_rgba(11,23,69,0.5)]"
    >
      <div className="flex items-center gap-3 rounded-xl bg-slate-50/80 px-3 py-3">
        <DashboardAvatar name={user.name} image={user.image} className="size-10" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
          <p className="truncate text-[11px] text-slate-500">{user.email}</p>
        </div>
      </div>
      <p className="px-3 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
        Signed in as{" "}
        <span className="text-brand-700">{ROLE_LABEL[role]}</span>
      </p>
      <div className="mt-1 space-y-0.5">
        <Link
          href={profileHref}
          role="menuitem"
          onClick={closePopovers}
          className={cn(
            "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-700",
            FOCUS_RING,
          )}
        >
          <UserRound className="size-4 text-slate-400" aria-hidden="true" />
          Profile
        </Link>
        <Link
          href="/"
          role="menuitem"
          onClick={closePopovers}
          className={cn(
            "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-700",
            FOCUS_RING,
          )}
        >
          <ExternalLink className="size-4 text-slate-400" aria-hidden="true" />
          Back to site
        </Link>
      </div>
      <div className="my-1.5 h-px bg-slate-100" />
      <button
        type="button"
        role="menuitem"
        onClick={handleLogoutClick}
        disabled={loggingOut}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60",
          FOCUS_RING,
        )}
      >
        {loggingOut ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <LogOut className="size-4" aria-hidden="true" />
        )}
        {loggingOut ? "Signing out…" : "Logout"}
      </button>
    </div>
  );

  return (
    <div className="flex min-h-svh w-full bg-mist text-ink">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-svh shrink-0 flex-col border-r border-slate-200/80 bg-white transition-[width] duration-300 ease-out lg:flex",
          collapsed ? "w-[92px]" : "w-[276px]",
        )}
      >
        <div
          className={cn(
            "flex h-[72px] shrink-0 items-center border-b border-slate-100",
            collapsed ? "justify-center gap-1.5 px-2" : "justify-between gap-2 pl-5 pr-3",
          )}
        >
          {collapsed ? (
            <Link
              href={roleHome}
              aria-label="Bechedaw.com — dashboard home"
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-xl bg-brand-50 ring-1 ring-brand-100",
                FOCUS_RING,
              )}
            >
              <Image
                src="/logo/logo.jpg"
                alt=""
                width={630}
                height={460}
                className="h-5 w-auto mix-blend-multiply"
              />
            </Link>
          ) : (
            <Logo href={roleHome} showTagline={false} />
          )}
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-pressed={collapsed}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "grid shrink-0 place-items-center rounded-xl text-slate-400 transition hover:bg-brand-50 hover:text-brand-700",
              FOCUS_RING,
              collapsed ? "size-8" : "size-10",
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-[18px]" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="size-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>

        {renderNav({ isCollapsed: collapsed })}

        <div
          className={cn(
            "shrink-0 space-y-2 border-t border-slate-100",
            collapsed ? "p-3" : "p-4",
          )}
        >
          {!collapsed ? (
            <div className="flex items-center gap-3 rounded-2xl bg-brand-50/70 p-3 ring-1 ring-brand-100/70">
              <DashboardAvatar name={user.name} image={user.image} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {user.name}
                </p>
                <span
                  className={cn(
                    "mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ring-1 ring-inset",
                    ROLE_BADGE_TONES[role],
                  )}
                >
                  {ROLE_LABEL[role]}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <DashboardAvatar
                name={user.name}
                image={user.image}
                className="size-10"
              />
              <span className="sr-only">
                {user.name} — {ROLE_LABEL[role]}
              </span>
            </div>
          )}

          <Link
            href="/"
            title={collapsed ? "Back to site" : undefined}
            className={cn(
              "flex h-10 items-center rounded-xl text-xs font-semibold text-slate-500 transition hover:bg-brand-50 hover:text-brand-700",
              FOCUS_RING,
              collapsed ? "justify-center" : "gap-2.5 px-3",
            )}
          >
            <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
            {collapsed ? (
              <span className="sr-only">Back to site</span>
            ) : (
              <span>Back to site</span>
            )}
          </Link>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
          <div className="flex h-16 w-full items-center gap-3 px-4 sm:h-[72px] sm:gap-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open dashboard menu"
              aria-haspopup="dialog"
              aria-expanded={mobileOpen}
              className={cn(
                "grid size-10 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 lg:hidden",
                FOCUS_RING,
              )}
            >
              <Menu className="size-[18px]" aria-hidden="true" />
            </button>

            <div className="min-w-0 flex-1">
              <nav aria-label="Breadcrumb" className="hidden md:block">
                <ol className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                  {crumbs.map((crumb, index) => (
                    <li
                      key={`${crumb.label}-${index}`}
                      className="flex min-w-0 items-center gap-1.5"
                    >
                      {index > 0 ? (
                        <ChevronRight
                          className="size-3 shrink-0 text-slate-300"
                          aria-hidden="true"
                        />
                      ) : null}
                      {crumb.href ? (
                        <Link
                          href={crumb.href}
                          className={cn(
                            "truncate rounded-sm transition hover:text-brand-700",
                            FOCUS_RING,
                          )}
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span
                          aria-current="page"
                          className="truncate text-slate-500"
                        >
                          {crumb.label}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </nav>
              <p className="truncate text-[15px] font-semibold tracking-[-0.025em] text-ink md:mt-0.5 md:text-lg">
                {pageTitle}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              {/* Notifications */}
              <NotificationBell
                buttonClassName="relative grid size-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
                panelClassName="fixed inset-x-3 top-[72px] z-50 origin-top sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:w-[min(22rem,calc(100vw-2rem))] sm:pt-2.5"
              />

              <span
                aria-hidden="true"
                className="hidden h-8 w-px bg-slate-200 sm:block"
              />

              {/* Profile dropdown */}
              <div ref={profileRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((value) => !value);
                  }}
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  aria-label={`Account menu for ${user.name}, ${ROLE_LABEL[role]}`}
                  className={cn(
                    "flex items-center gap-2.5 rounded-full border border-transparent p-1 pr-1.5 transition hover:border-slate-200 hover:bg-slate-50 sm:pr-3",
                    FOCUS_RING,
                    profileOpen && "border-slate-200 bg-slate-50",
                  )}
                >
                  <DashboardAvatar name={user.name} image={user.image} />
                  <span className="hidden min-w-0 text-left sm:block">
                    <span className="block max-w-[9.5rem] truncate text-sm font-semibold leading-tight text-ink">
                      {user.name}
                    </span>
                    <span
                      className={cn(
                        "mt-0.5 inline-flex rounded-full px-1.5 py-px text-[9px] font-semibold uppercase tracking-[0.12em] ring-1 ring-inset",
                        ROLE_BADGE_TONES[role],
                      )}
                    >
                      {ROLE_LABEL[role]}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "size-4 shrink-0 text-slate-400 transition-transform duration-200",
                      profileOpen && "rotate-180",
                    )}
                  />
                </button>
                <AnimatePresence>
                  {profileOpen ? (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 top-full"
                    >
                      {profileMenu}
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        <main className="relative flex-1">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-brand-100/60 via-brand-50/30 to-transparent"
          />
          <div className="relative mx-auto w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-9">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile slide-in drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            key="dashboard-mobile-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[90] lg:hidden"
          >
            <motion.div
              aria-hidden="true"
              onClick={() => setMobileOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-brand-950/50 backdrop-blur-sm"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Dashboard navigation"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 flex w-[86%] max-w-[318px] flex-col bg-white shadow-2xl shadow-brand-950/30"
            >
              <div className="flex h-[72px] shrink-0 items-center justify-between gap-2 border-b border-slate-100 pl-5 pr-3">
                <Logo href={roleHome} showTagline={false} />
                <button
                  type="button"
                  autoFocus
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close dashboard menu"
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-ink",
                    FOCUS_RING,
                  )}
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>

              {renderNav({
                isCollapsed: false,
                onNavigate: () => setMobileOpen(false),
              })}

              <div className="shrink-0 space-y-2 border-t border-slate-100 p-4">
                <div className="flex items-center gap-3 rounded-2xl bg-brand-50/70 p-3 ring-1 ring-brand-100/70">
                  <DashboardAvatar name={user.name} image={user.image} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {user.name}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {user.email}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700",
                      FOCUS_RING,
                    )}
                  >
                    <ExternalLink className="size-4" aria-hidden="true" />
                    Back to site
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogoutClick}
                    disabled={loggingOut}
                    className={cn(
                      "flex h-10 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60",
                      FOCUS_RING,
                    )}
                  >
                    {loggingOut ? (
                      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <LogOut className="size-4" aria-hidden="true" />
                    )}
                    {loggingOut ? "Signing out…" : "Logout"}
                  </button>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

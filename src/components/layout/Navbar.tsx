"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  Car,
  ChevronDown,
  Laptop,
  LayoutDashboard,
  LogOut,
  Menu,
  Microwave,
  Search,
  Settings,
  Shirt,
  ShoppingBag,
  Sofa,
  Tag,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { Logo } from "@/components/ui/Logo";

type Role = "admin" | "user" | "seller";
type SellerStatus = "pending" | "approved" | "rejected";

export type NavbarUser = {
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  sellerStatus?: SellerStatus;
};

type NavbarProps = {
  user?: NavbarUser | null;
  /** Wire this to BetterAuth's signOut once auth is connected. */
  onLogout?: () => void | Promise<void>;
};

type CategoryLink = {
  label: string;
  href: string;
  blurb: string;
  icon: ComponentType<{ className?: string }>;
};

const PRIMARY_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
];

const SECONDARY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const CATEGORIES: CategoryLink[] = [
  {
    label: "Electronics",
    href: "/categories/electronics",
    blurb: "Phones, laptops & audio",
    icon: Laptop,
  },
  {
    label: "Furniture",
    href: "/categories/furniture",
    blurb: "Sofas, desks & decor",
    icon: Sofa,
  },
  {
    label: "Vehicles",
    href: "/categories/vehicles",
    blurb: "Cars, bikes & parts",
    icon: Car,
  },
  {
    label: "Books",
    href: "/categories/books",
    blurb: "Textbooks & novels",
    icon: BookOpen,
  },
  {
    label: "Fashion",
    href: "/categories/fashion",
    blurb: "Clothing & accessories",
    icon: Shirt,
  },
  {
    label: "Home Appliances",
    href: "/categories/home-appliances",
    blurb: "Kitchen & living",
    icon: Microwave,
  },
];

const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  user: "Buyer",
  seller: "Seller",
};

const cx = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function UserAvatar({ user, size = 32 }: { user: NavbarUser; size?: number }) {
  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt=""
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        className="shrink-0 rounded-full object-cover ring-2 ring-white"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className="grid shrink-0 place-items-center rounded-full bg-brand-600 font-semibold text-white ring-2 ring-white"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(10, Math.round(size * 0.36)),
      }}
      aria-hidden="true"
    >
      {initials(user.name)}
    </span>
  );
}

function NavSearch({ className = "" }: { className?: string }) {
  return (
    <form
      action="/listings"
      role="search"
      className={cx(
        "group flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 px-3.5 transition focus-within:border-brand-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-100",
        className,
      )}
    >
      <Search
        className="size-4 shrink-0 text-slate-400 transition group-focus-within:text-brand-600"
        aria-hidden="true"
      />
      <input
        type="search"
        name="q"
        placeholder="Search the marketplace"
        aria-label="Search listings"
        className="w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
      />
    </form>
  );
}

export default function Navbar({ user = null, onLogout }: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/user";

  const menuItems =
    user && user.role !== "admin"
      ? [
          { label: "Dashboard", href: dashboardHref, icon: LayoutDashboard },
          ...(user.role === "seller"
            ? [
                {
                  label: "My Listings",
                  href: "/dashboard/seller/listings",
                  icon: Tag,
                },
              ]
            : []),
          {
            label: "My Orders",
            href:
              user.role === "seller"
                ? "/dashboard/seller/purchases"
                : "/dashboard/user/orders",
            icon: ShoppingBag,
          },
          {
            label: "Profile Settings",
            href:
              user.role === "seller"
                ? "/dashboard/seller/profile"
                : "/dashboard/user/profile",
            icon: Settings,
          },
        ]
      : [{ label: "Dashboard", href: dashboardHref, icon: LayoutDashboard }];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [userMenuOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const closeMenus = () => {
    setUserMenuOpen(false);
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await onLogout?.();
    closeMenus();
  };

  return (
    <>
      {/* Utility strip */}
      <div className="bg-brand-950 text-white">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-4 text-[11px] sm:px-6 lg:px-8">
          <p className="flex min-w-0 items-center gap-2 text-white/70">
            <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
            </span>
            <span className="truncate">
              Bechedaw is now live in Dhaka — buy &amp; sell with confidence.
            </span>
          </p>
          <div className="hidden items-center gap-4 sm:flex">
            <Link
              href="/become-a-seller"
              className="font-medium text-white/75 transition hover:text-white"
            >
              Sell on Bechedaw
            </Link>
            <span aria-hidden="true" className="h-3 w-px bg-white/15" />
            <Link
              href="/contact"
              className="font-medium text-white/75 transition hover:text-white"
            >
              Help center
            </Link>
          </div>
        </div>
      </div>

      <header
        className={cx(
          "sticky top-0 z-50 border-b backdrop-blur-xl transition-all duration-300",
          scrolled
            ? "border-slate-200/80 bg-white/90 shadow-[0_12px_36px_-24px_rgba(11,23,69,0.45)]"
            : "border-transparent bg-white/80",
        )}
      >
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Logo />

          <nav
            aria-label="Primary navigation"
            className="ml-2 hidden items-center gap-0.5 lg:flex"
          >
            {PRIMARY_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cx(
                  "relative rounded-full px-3 py-2 text-sm font-medium transition",
                  isActive(link.href)
                    ? "text-brand-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-ink",
                )}
              >
                {link.label}
                {isActive(link.href) ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand-600"
                  />
                ) : null}
              </Link>
            ))}

            {/* Categories mega-menu */}
            <div className="group relative">
              <Link
                href="/categories"
                aria-current={isActive("/categories") ? "page" : undefined}
                className={cx(
                  "relative flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium transition",
                  isActive("/categories")
                    ? "text-brand-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-ink",
                )}
              >
                Categories
                <ChevronDown
                  aria-hidden="true"
                  className="size-3.5 text-slate-400 transition duration-200 group-hover:rotate-180 group-focus-within:rotate-180"
                />
              </Link>

              <div className="invisible absolute left-1/2 top-full z-50 w-[34rem] -translate-x-1/2 pt-4 opacity-0 transition duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <div className="grid grid-cols-2 gap-1 rounded-3xl border border-slate-100 bg-white p-3 shadow-2xl shadow-brand-950/10 ring-1 ring-black/5">
                  {CATEGORIES.map((category) => (
                    <Link
                      key={category.href}
                      href={category.href}
                      className="group/item flex items-center gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-brand-50"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 transition group-hover/item:bg-brand-600 group-hover/item:text-white">
                        <category.icon className="size-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-ink">
                          {category.label}
                        </span>
                        <span className="block truncate text-[11px] text-slate-400">
                          {category.blurb}
                        </span>
                      </span>
                    </Link>
                  ))}
                  <Link
                    href="/categories"
                    className="col-span-2 mt-1 flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
                  >
                    Browse all categories
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {SECONDARY_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cx(
                  "relative rounded-full px-3 py-2 text-sm font-medium transition",
                  isActive(link.href)
                    ? "text-brand-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-ink",
                )}
              >
                {link.label}
                {isActive(link.href) ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand-600"
                  />
                ) : null}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <NavSearch className="hidden w-56 xl:flex" />

            {/* Compact search trigger between lg and xl */}
            <Link
              href="/listings"
              aria-label="Search listings"
              className="hidden size-10 place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:text-brand-700 lg:grid xl:hidden"
            >
              <Search className="size-[18px]" aria-hidden="true" />
            </Link>

            {user ? (
              <>
                <Link
                  href="/dashboard/notifications"
                  aria-label="Notifications"
                  className="relative hidden size-10 place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:text-brand-700 sm:grid"
                >
                  <Bell className="size-[18px]" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className="absolute right-2.5 top-2.5 size-1.5 rounded-full bg-brand-600 ring-2 ring-white"
                  />
                </Link>

                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((open) => !open)}
                    aria-expanded={userMenuOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-2.5 transition hover:border-brand-200 hover:shadow-sm"
                  >
                    <UserAvatar user={user} />
                    <span className="hidden max-w-24 truncate text-sm font-semibold text-ink sm:block">
                      {user.name.split(" ")[0]}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={cx(
                        "size-4 text-slate-400 transition",
                        userMenuOpen && "rotate-180",
                      )}
                    />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen ? (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="absolute right-0 top-full z-50 mt-3 w-72 origin-top-right overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl shadow-brand-950/15"
                      >
                        <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3.5">
                          <UserAvatar user={user} size={40} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink">
                              {user.name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {user.email}
                            </p>
                          </div>
                          <span className="ml-auto rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-700 ring-1 ring-brand-100">
                            {ROLE_LABEL[user.role]}
                          </span>
                        </div>

                        <div className="p-1.5">
                          {menuItems.map((item) => (
                            <Link
                              key={item.label}
                              href={item.href}
                              role="menuitem"
                              onClick={closeMenus}
                              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-800"
                            >
                              <item.icon className="size-4 text-slate-400" />
                              {item.label}
                            </Link>
                          ))}
                        </div>

                        <div className="border-t border-slate-100 p-1.5">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                          >
                            <LogOut className="size-4" aria-hidden="true" />
                            Log out
                          </button>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-full px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-ink md:inline-flex"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="group hidden items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 hover:shadow-brand-600/35 sm:inline-flex"
                >
                  Register
                  <ArrowUpRight
                    className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              className="grid size-10 place-items-center rounded-full border border-slate-200 text-ink transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation */}
      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.button
              key="nav-backdrop"
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[60] bg-brand-950/45 backdrop-blur-sm lg:hidden"
            />

            <motion.aside
              key="nav-panel"
              id="mobile-navigation"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed inset-y-0 right-0 z-[70] flex w-[min(22rem,90vw)] flex-col bg-white shadow-2xl lg:hidden"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-4">
                <Logo />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="grid size-10 place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:border-brand-200 hover:text-brand-700"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-5">
                <NavSearch className="h-11 w-full" />

                <nav aria-label="Mobile navigation links" className="mt-6">
                  {[
                    ...PRIMARY_LINKS,
                    { label: "Categories", href: "/categories" },
                    ...SECONDARY_LINKS,
                  ].map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isActive(link.href) ? "page" : undefined}
                      className={cx(
                        "flex items-center justify-between border-b border-slate-100 py-3.5 text-[15px] font-medium transition",
                        isActive(link.href)
                          ? "text-brand-700"
                          : "text-slate-700 hover:text-brand-700",
                      )}
                    >
                      {link.label}
                      <ArrowUpRight
                        className="size-4 text-slate-300"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </nav>

                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Shop by category
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {CATEGORIES.map((category) => (
                    <Link
                      key={category.href}
                      href={category.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 text-xs font-medium text-slate-600 transition hover:border-brand-100 hover:bg-brand-50 hover:text-brand-700"
                    >
                      <category.icon className="size-4 shrink-0 text-brand-600" />
                      <span className="truncate">{category.label}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="shrink-0 border-t border-slate-100 p-4">
                {user ? (
                  <>
                    <div className="flex items-center gap-3 rounded-2xl bg-brand-50/70 p-3 ring-1 ring-brand-100">
                      <UserAvatar user={user} size={40} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {ROLE_LABEL[user.role]}
                          {user.role === "seller" && user.sellerStatus
                            ? ` · ${user.sellerStatus}`
                            : ""}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={dashboardHref}
                      onClick={() => setMobileOpen(false)}
                      className="mt-3 flex h-11 items-center justify-center gap-2 rounded-full bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700"
                    >
                      Go to dashboard
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full border border-slate-200 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <LogOut className="size-4" aria-hidden="true" />
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/login"
                        onClick={() => setMobileOpen(false)}
                        className="flex h-11 items-center justify-center rounded-full border border-slate-200 text-sm font-semibold text-ink transition hover:border-brand-200 hover:text-brand-700"
                      >
                        Log in
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setMobileOpen(false)}
                        className="flex h-11 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-700"
                      >
                        Register
                      </Link>
                    </div>
                    <p className="mt-3 text-center text-xs text-slate-500">
                      Have something to sell?{" "}
                      <Link
                        href="/register?role=seller"
                        onClick={() => setMobileOpen(false)}
                        className="font-semibold text-brand-700 hover:text-brand-800"
                      >
                        Start selling
                      </Link>
                    </p>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}

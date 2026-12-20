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
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ComponentType } from "react";
import { Logo } from "@/components/ui/Logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut, useSession } from "@/lib/auth-client";
import {
  getPublicCategories,
  type PublicCategory,
} from "@/lib/services/public";

type Role = "admin" | "user" | "seller";
type SellerStatus = "pending" | "approved" | "rejected";

export type NavbarUser = {
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  sellerStatus?: SellerStatus;
};

function normalizeRole(role?: string | null): Role {
  const value = role?.trim().toLowerCase();
  return value === "admin" || value === "seller" ? value : "user";
}

function normalizeSellerStatus(
  status?: string | null,
): SellerStatus | undefined {
  const value = status?.trim().toLowerCase();
  return value === "pending" || value === "approved" || value === "rejected"
    ? value
    : undefined;
}

type CategoryIcon = ComponentType<{ className?: string }>;

const PRIMARY_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
];

const SECONDARY_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const CATEGORY_ICON_RULES: Array<{
  keywords: string[];
  icon: CategoryIcon;
}> = [
  {
    keywords: [
      "electronic",
      "phone",
      "laptop",
      "computer",
      "audio",
      "tech",
      "camera",
    ],
    icon: Laptop,
  },
  {
    keywords: ["furniture", "sofa", "decor", "interior"],
    icon: Sofa,
  },
  {
    keywords: ["vehicle", "car", "bike", "motor", "automotive"],
    icon: Car,
  },
  {
    keywords: ["book", "stationery", "education", "textbook"],
    icon: BookOpen,
  },
  {
    keywords: ["fashion", "clothing", "apparel", "shoe", "accessor", "beauty"],
    icon: Shirt,
  },
  {
    keywords: ["appliance", "kitchen", "gadget"],
    icon: Microwave,
  },
];

function resolveCategoryIcon(name: string): CategoryIcon {
  const value = name.toLowerCase();
  const match = CATEGORY_ICON_RULES.find((rule) =>
    rule.keywords.some((keyword) => value.includes(keyword)),
  );
  return match?.icon ?? Tag;
}

function categoryHref(category: PublicCategory): string {
  return `/categories/${encodeURIComponent(category._id)}`;
}

function categoryBlurb(category: PublicCategory): string {
  const description = category.description?.trim();
  if (description) return description;
  const count = Number.isFinite(category.listingCount)
    ? category.listingCount
    : 0;
  return `${count} ${count === 1 ? "listing" : "listings"}`;
}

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
      method="get"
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
        name="search"
        placeholder="Search the marketplace"
        aria-label="Search listings"
        className="w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
      />
    </form>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [categoriesStatus, setCategoriesStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [categoriesReloadKey, setCategoriesReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getPublicCategories()
      .then((items) => {
        if (cancelled) return;
        setCategories(items);
        setCategoriesStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setCategoriesStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [categoriesReloadKey]);

  const sessionUser = session?.user as
    | {
        name?: string | null;
        email?: string | null;
        image?: string | null;
        role?: string | null;
        sellerStatus?: string | null;
      }
    | undefined;

  const user: NavbarUser | null = sessionUser
    ? {
        name: sessionUser.name?.trim() || "Bechedaw member",
        email: sessionUser.email ?? "",
        image: sessionUser.image ?? null,
        role: normalizeRole(sessionUser.role),
        sellerStatus: normalizeSellerStatus(sessionUser.sellerStatus),
      }
    : null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/user";

  const menuItems = user
    ? [
        { label: "Dashboard", href: dashboardHref, icon: LayoutDashboard },
        ...(user.role === "seller" && user.sellerStatus === "approved"
          ? [
              {
                label: "My Listings",
                href: "/dashboard/seller/listings",
                icon: Tag,
              },
            ]
          : []),
        ...(user.role !== "admin"
          ? [
              {
                label: "My Orders",
                href:
                  user.role === "seller"
                    ? "/dashboard/seller/purchases"
                    : "/dashboard/user/orders",
                icon: ShoppingBag,
              },
            ]
          : []),
        {
          label: "Profile Settings",
          href:
            user.role === "admin"
              ? "/dashboard/admin"
              : user.role === "seller"
                ? "/dashboard/seller/profile"
                : "/dashboard/user/profile",
          icon: Settings,
        },
      ]
    : [];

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
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const closeMenus = () => {
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } finally {
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    }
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
              href="/register?role=seller"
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
                  {categoriesStatus === "loading" ? (
                    Array.from({ length: 6 }, (_, index) => (
                      <div
                        key={index}
                        aria-hidden="true"
                        className="flex items-center gap-3 rounded-2xl px-3 py-2.5"
                      >
                        <span className="size-9 shrink-0 animate-pulse rounded-xl bg-slate-100" />
                        <span className="min-w-0 flex-1 space-y-1.5">
                          <span className="block h-3.5 w-24 animate-pulse rounded-full bg-slate-100" />
                          <span className="block h-2.5 w-32 animate-pulse rounded-full bg-slate-100" />
                        </span>
                      </div>
                    ))
                  ) : categoriesStatus === "error" ? (
                    <div className="col-span-2 flex items-center justify-between gap-3 rounded-2xl bg-rose-50/70 px-3.5 py-3 text-xs text-rose-700">
                      <span>Couldn&apos;t load categories.</span>
                      <button
                        type="button"
                        onClick={() => {
                          setCategoriesStatus("loading");
                          setCategoriesReloadKey((value) => value + 1);
                        }}
                        className="font-semibold underline underline-offset-2 hover:text-rose-800"
                      >
                        Retry
                      </button>
                    </div>
                  ) : categories.length === 0 ? (
                    <p className="col-span-2 rounded-2xl bg-slate-50 px-3.5 py-3 text-xs text-slate-500">
                      No categories yet.
                    </p>
                  ) : (
                    categories.map((category) => {
                      const Icon = resolveCategoryIcon(category.name);
                      return (
                        <Link
                          key={category._id}
                          href={categoryHref(category)}
                          className="group/item flex items-center gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-brand-50"
                        >
                          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 transition group-hover/item:bg-brand-600 group-hover/item:text-white">
                            <Icon className="size-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-ink">
                              {category.name}
                            </span>
                            <span className="block truncate text-[11px] text-slate-400">
                              {categoryBlurb(category)}
                            </span>
                          </span>
                        </Link>
                      );
                    })
                  )}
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

            {isPending ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2"
              >
                <span className="sr-only">Loading your account…</span>
                <span
                  aria-hidden="true"
                  className="hidden h-10 w-16 animate-pulse rounded-full bg-slate-100 md:inline-block"
                />
                <span
                  aria-hidden="true"
                  className="hidden h-10 w-24 animate-pulse rounded-full bg-slate-100 sm:inline-block"
                />
                <span
                  aria-hidden="true"
                  className="h-10 w-10 animate-pulse rounded-full bg-slate-100 sm:hidden"
                />
              </div>
            ) : user ? (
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

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={`Open account menu for ${user.name}`}
                      className="group flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 pr-2.5 transition hover:border-brand-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 data-[state=open]:border-brand-200 data-[state=open]:shadow-sm"
                    >
                      <UserAvatar user={user} />
                      <span className="hidden max-w-24 truncate text-sm font-semibold text-ink sm:block">
                        {user.name.split(" ")[0]}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className="size-4 text-slate-400 transition group-data-[state=open]:rotate-180"
                      />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    align="end"
                    sideOffset={12}
                    className="w-72 origin-top-right"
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
                        <DropdownMenuItem key={item.label} asChild>
                          <Link
                            href={item.href}
                            onClick={closeMenus}
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-800 focus:bg-brand-50 focus:text-brand-800"
                          >
                            <item.icon className="size-4 text-slate-400" />
                            {item.label}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </div>

                    <div className="border-t border-slate-100 p-1.5">
                      <DropdownMenuItem asChild>
                        <button
                          type="button"
                          onClick={() => void handleLogout()}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 focus:bg-rose-50 focus:text-rose-600"
                        >
                          <LogOut className="size-4" aria-hidden="true" />
                          Log out
                        </button>
                      </DropdownMenuItem>
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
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
                  {categoriesStatus === "loading" ? (
                    Array.from({ length: 6 }, (_, index) => (
                      <span
                        key={index}
                        aria-hidden="true"
                        className="block h-10 animate-pulse rounded-xl bg-slate-100"
                      />
                    ))
                  ) : categoriesStatus === "error" ? (
                    <div className="col-span-2 flex items-center justify-between gap-2 rounded-xl border border-rose-100 bg-rose-50/60 px-3 py-2.5 text-xs text-rose-700">
                      <span>Couldn&apos;t load categories.</span>
                      <button
                        type="button"
                        onClick={() => {
                          setCategoriesStatus("loading");
                          setCategoriesReloadKey((value) => value + 1);
                        }}
                        className="font-semibold underline underline-offset-2"
                      >
                        Retry
                      </button>
                    </div>
                  ) : categories.length === 0 ? (
                    <p className="col-span-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
                      No categories yet.
                    </p>
                  ) : (
                    categories.map((category) => {
                      const Icon = resolveCategoryIcon(category.name);
                      return (
                        <Link
                          key={category._id}
                          href={categoryHref(category)}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 text-xs font-medium text-slate-600 transition hover:border-brand-100 hover:bg-brand-50 hover:text-brand-700"
                        >
                          <Icon className="size-4 shrink-0 text-brand-600" />
                          <span className="truncate">{category.name}</span>
                        </Link>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="shrink-0 border-t border-slate-100 p-4">
                {isPending ? (
                  <div role="status" aria-live="polite">
                    <span className="sr-only">Loading your account…</span>
                    <div
                      aria-hidden="true"
                      className="h-[4.25rem] animate-pulse rounded-2xl bg-slate-100"
                    />
                    <div
                      aria-hidden="true"
                      className="mt-3 h-11 animate-pulse rounded-full bg-slate-100"
                    />
                    <div
                      aria-hidden="true"
                      className="mt-2 h-11 animate-pulse rounded-full bg-slate-100"
                    />
                  </div>
                ) : user ? (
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
                    <nav aria-label="Account navigation" className="mt-3 space-y-1">
                      {menuItems.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-800"
                        >
                          <item.icon className="size-4 text-slate-400" />
                          {item.label}
                        </Link>
                      ))}
                    </nav>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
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

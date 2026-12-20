import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  LayoutDashboard,
  LockKeyhole,
  LogIn,
} from "lucide-react";
import Link from "next/link";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/format";
import { getRoleHome, ROLE_LABEL } from "@/lib/dashboard-types";
import { getServerSession, toDashboardUser } from "@/lib/guards";

export const instant = false;

export const metadata: Metadata = {
  title: "Access denied",
};

export default async function UnauthorizedPage() {
  let session: Awaited<ReturnType<typeof getServerSession>> = null;
  try {
    session = await getServerSession();
  } catch {
    session = null;
  }

  const user = session?.user ? toDashboardUser(session.user) : null;

  return (
    <div className="relative flex min-h-svh w-full flex-col overflow-hidden bg-mist">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-40 size-[30rem] rounded-full bg-amber-100/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-36 size-[28rem] rounded-full bg-brand-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
      />

      <header className="relative z-10 flex h-20 items-center px-4 sm:px-8">
        <Logo href="/" showTagline={false} />
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-16 pt-4 sm:px-6">
        <div className={cn(panelClass, "w-full max-w-xl p-6 sm:p-9")}>
          <div className="flex flex-col items-center text-center">
            <span className="relative grid size-16 place-items-center rounded-3xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
              <LockKeyhole className="size-8" aria-hidden="true" />
            </span>
            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700">
              403 — Access denied
            </p>
            <h1 className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-3xl">
              You don&apos;t have access to this page
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
              {user ? (
                <>
                  This area is meant for a different type of account. Your
                  dashboard is still right where you left it — head there to
                  keep managing your orders, listings and settings.
                </>
              ) : (
                <>
                  This page is only available to signed-in accounts with the
                  right role. Log in to continue, or head back to the homepage
                  to keep browsing.
                </>
              )}
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5">
            {user ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Signed in as
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-ink">
                    {user.name}
                  </p>
                  {user.email ? (
                    <p className="truncate text-xs text-slate-500">
                      {user.email}
                    </p>
                  ) : null}
                </div>
                <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-brand-100 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 shadow-sm">
                  Current role
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] uppercase tracking-wide">
                    {ROLE_LABEL[user.role]}
                  </span>
                </span>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-slate-600">
                You&apos;re not logged in right now. Sign in with the account
                that has access, and we&apos;ll take you to the right
                dashboard.
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/"
              className={cn(secondaryButtonClass, "w-full sm:w-auto")}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to home
            </Link>
            {user ? (
              <Link
                href={getRoleHome(user.role)}
                className={cn(primaryButtonClass, "w-full sm:w-auto")}
              >
                <LayoutDashboard className="size-4" aria-hidden="true" />
                Go to my dashboard
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href="/login"
                className={cn(primaryButtonClass, "w-full sm:w-auto")}
              >
                <LogIn className="size-4" aria-hidden="true" />
                Log in
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )}
          </div>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-slate-400">
            Think you should have access? Email{" "}
            <a
              href="mailto:support@bechedaw.com?subject=Dashboard%20access"
              className="font-semibold text-brand-700 underline-offset-2 hover:underline"
            >
              support@bechedaw.com
            </a>
            .
          </p>
        </div>
      </main>
    </div>
  );
}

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
              This dashboard isn&apos;t for your account
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
              {user ? (
                <>
                  You&apos;re signed in as{" "}
                  <span className="font-semibold text-ink">{user.name}</span> (
                  {ROLE_LABEL[user.role]} account). That page is reserved for a
                  different type of Bechedaw.com account, so we&apos;ve paused
                  this request to keep everyone&apos;s data safe.
                </>
              ) : (
                <>
                  That page needs a Bechedaw.com account with a different role.
                  Log in with the right account, or head back to the homepage
                  to keep browsing.
                </>
              )}
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-600 sm:p-5">
            {user ? (
              <>
                Your {ROLE_LABEL[user.role]} dashboard is right where you left
                it — your orders, saved items and settings are all there.
              </>
            ) : (
              <>
                If you were trying to reach your dashboard, log in first and
                we&apos;ll take you to the right place based on your account
                type.
              </>
            )}
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/"
              className={cn(secondaryButtonClass, "w-full sm:w-auto")}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to homepage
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

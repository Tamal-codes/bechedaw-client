"use client";

import {
  ArrowLeft,
  LifeBuoy,
  LoaderCircle,
  LogOut,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/ui/Logo";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { signOut } from "@/lib/auth-client";
import { ROLE_LABEL, type DashboardUser } from "@/lib/dashboard-types";
import { cn } from "@/lib/format";

export default function AccountSuspended({ user }: { user: DashboardUser }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleSignOut() {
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

  return (
    <div className="relative flex min-h-svh w-full flex-col overflow-hidden bg-mist">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-40 size-[30rem] rounded-full bg-rose-100/60 blur-3xl"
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
            <span className="relative grid size-16 place-items-center rounded-3xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
              <ShieldAlert className="size-8" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -right-1.5 -top-1.5 size-4 rounded-full bg-rose-500 ring-4 ring-white"
              />
            </span>
            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-600">
              Access paused
            </p>
            <h1 className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-3xl">
              Your account is suspended
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
              Hi {user.name}, your {ROLE_LABEL[user.role].toLowerCase()} account
              has been suspended. Dashboard access, new orders and selling
              tools are unavailable while the suspension is active.
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              What you can do
            </p>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
              <li className="flex gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-rose-400"
                />
                <span>
                  If you think this was a mistake, contact our support team
                  with the email linked to your account
                  {user.email ? (
                    <>
                      {" "}
                      (
                      <span className="font-medium text-ink">
                        {user.email}
                      </span>
                      )
                    </>
                  ) : null}
                  .
                </span>
              </li>
              <li className="flex gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-rose-400"
                />
                <span>
                  Include any order reference numbers so we can review your
                  case faster.
                </span>
              </li>
              <li className="flex gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-rose-400"
                />
                <span>
                  Sign out if you need to switch to a different Bechedaw
                  account.
                </span>
              </li>
            </ul>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center">
            <Link
              href="/"
              className={cn(
                secondaryButtonClass,
                "w-full whitespace-nowrap px-4 sm:w-auto",
              )}
            >
              <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
              Back to homepage
            </Link>
            <a
              href="mailto:support@bechedaw.com?subject=Suspended%20account%20appeal"
              className={cn(
                secondaryButtonClass,
                "w-full whitespace-nowrap px-4 sm:w-auto",
              )}
            >
              <LifeBuoy className="size-4 shrink-0" aria-hidden="true" />
              Contact support
            </a>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={loggingOut}
              className={cn(
                primaryButtonClass,
                "w-full whitespace-nowrap px-4 sm:w-auto",
              )}
            >
              {loggingOut ? (
                <LoaderCircle
                  className="size-4 shrink-0 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <LogOut className="size-4 shrink-0" aria-hidden="true" />
              )}
              {loggingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>

          <p className="mt-5 text-center text-[11px] text-slate-400">
            Support requests are usually answered within 1–2 business days.
          </p>
        </div>
      </main>
    </div>
  );
}

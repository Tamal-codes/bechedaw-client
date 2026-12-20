"use client";

import { ArrowLeft, RotateCcw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import {
  panelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/dashboard/styles";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/format";

export default function ErrorPage({ reset }: { reset: () => void }) {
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
        <div className={cn(panelClass, "w-full max-w-xl p-6 text-center sm:p-9")}>
          <div className="flex flex-col items-center">
            <span className="grid size-16 place-items-center rounded-3xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
              <TriangleAlert className="size-8" aria-hidden="true" />
            </span>

            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-600">
              Unexpected error
            </p>

            <h1 className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-3xl">
              Something went wrong
            </h1>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
              We hit an unexpected snag while loading this page. It&apos;s
              usually temporary — try again, or head back home and keep
              browsing.
            </p>
          </div>

          <div className="mt-7 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/"
              className={cn(secondaryButtonClass, "w-full sm:w-auto")}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to home
            </Link>
            <button
              type="button"
              onClick={() => reset()}
              className={cn(primaryButtonClass, "w-full sm:w-auto")}
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Try again
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

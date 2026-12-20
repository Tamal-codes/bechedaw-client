"use client";

import Link from "next/link";
import "./globals.css";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body className="bg-mist text-ink antialiased">
        <title>Something went wrong · Bechedaw</title>
        <main className="flex min-h-svh items-center justify-center px-4 py-16">
          <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-7 text-center shadow-[0_18px_50px_-36px_rgba(11,23,69,0.35)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-600">
              Unexpected error
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-[-0.035em] text-ink">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              An unexpected error stopped this page from loading. Please try
              again.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-ink transition hover:border-brand-200 hover:bg-brand-50/60 hover:text-brand-700"
              >
                Back to home
              </Link>
              <button
                type="button"
                onClick={() => reset()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition hover:bg-brand-700"
              >
                Try again
              </button>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}

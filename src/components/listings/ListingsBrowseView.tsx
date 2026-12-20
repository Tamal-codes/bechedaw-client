"use client";

import { ShoppingBag } from "lucide-react";
import { useSearchParams } from "next/navigation";
import ListingsBrowser from "@/components/listings/ListingsBrowser";

export default function ListingsBrowseView() {
  const searchParams = useSearchParams();
  const query = (searchParams.get("search") ?? "").trim();

  return (
    <section
      aria-labelledby="browse-listings-title"
      className="relative isolate overflow-hidden bg-mist pb-20 pt-10 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-40 -z-10 size-[34rem] rounded-full bg-brand-200/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-36 top-80 -z-10 size-[30rem] rounded-full bg-brand-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_72%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 shadow-sm backdrop-blur">
            <ShoppingBag className="size-3.5" aria-hidden="true" />
            Marketplace
          </span>
          <h1
            id="browse-listings-title"
            className="mt-5 text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-ink sm:text-4xl lg:text-[2.75rem]"
          >
            {query ? (
              <>
                Results for{" "}
                <span className="text-brand-700">“{query}”</span>
              </>
            ) : (
              "Find something worth keeping."
            )}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {query
              ? "Browse matching items from sellers across Bechedaw. Refine your search or explore everything on the marketplace."
              : "Discover pre-loved electronics, furniture, fashion and more from sellers across Bangladesh — all in one place."}
          </p>
        </header>

        <div className="mt-10">
          <ListingsBrowser />
        </div>
      </div>
    </section>
  );
}

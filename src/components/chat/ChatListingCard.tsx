import { ImageOff, MapPin } from "lucide-react";
import Link from "next/link";
import type { ChatListing } from "@/lib/services/assistant";

const bdt = new Intl.NumberFormat("en-BD");

export default function ChatListingCard({ listing }: { listing: ChatListing }) {
  return (
    <Link
      href={`/listings/${listing._id}`}
      className="flex w-44 shrink-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
    >
      <div className="aspect-[4/3] w-full bg-slate-100">
        {listing.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.image}
            alt={listing.title}
            className="size-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className="grid size-full place-items-center text-slate-300">
            <ImageOff className="size-6" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2.5">
        <p className="truncate text-xs font-semibold text-slate-900">{listing.title}</p>
        <p className="text-sm font-semibold text-brand-700">৳ {bdt.format(listing.price)}</p>
        <div className="mt-auto flex items-center justify-between gap-1 pt-1">
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium capitalize text-brand-700">
            {listing.condition}
          </span>
          <span className="flex min-w-0 items-center gap-0.5 text-[10px] text-slate-500">
            <MapPin className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{listing.location}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
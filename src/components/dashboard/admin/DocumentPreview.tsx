"use client";

import { FileText, ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/format";

type DocumentPreviewProps = {
  url?: string | null;
  title: string;
  className?: string;
};

/** Preview of a seller's submitted NID / business document. */
export default function DocumentPreview({
  url,
  title,
  className,
}: DocumentPreviewProps) {
  const [failed, setFailed] = useState(false);
  const src = url?.trim() || "";
  const showImage = Boolean(src) && !failed;

  return (
    <span
      className={cn(
        "relative grid place-items-center overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200/80",
        className,
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`${title} document preview`}
          className="size-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="flex flex-col items-center gap-2 px-4 text-center text-slate-400">
          {src ? (
            <ImageOff className="size-6" aria-hidden="true" />
          ) : (
            <FileText className="size-6" aria-hidden="true" />
          )}
          <span className="text-[11px] font-medium leading-tight">
            No document preview
          </span>
        </span>
      )}
    </span>
  );
}

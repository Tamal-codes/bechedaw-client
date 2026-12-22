import { cn } from "@/lib/format";

export type StatusBadgeKind =
  | "order"
  | "payment"
  | "listing"
  | "seller"
  | "transaction"
  | "auto";

type BadgeTone =
  | "amber"
  | "blue"
  | "emerald"
  | "rose"
  | "slate"
  | "indigo";

const TONES: Record<BadgeTone, { chip: string; dot: string }> = {
  amber: {
    chip: "bg-amber-50 text-amber-800 ring-amber-200/80",
    dot: "bg-amber-500",
  },
  blue: {
    chip: "bg-sky-50 text-sky-700 ring-sky-200/80",
    dot: "bg-sky-500",
  },
  emerald: {
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
    dot: "bg-emerald-500",
  },
  rose: {
    chip: "bg-rose-50 text-rose-700 ring-rose-200/80",
    dot: "bg-rose-500",
  },
  slate: {
    chip: "bg-slate-100 text-slate-600 ring-slate-200/80",
    dot: "bg-slate-400",
  },
  indigo: {
    chip: "bg-brand-50 text-brand-700 ring-brand-200/80",
    dot: "bg-brand-600",
  },
};

const STATUS_TONES: Record<
  Exclude<StatusBadgeKind, "auto">,
  Record<string, BadgeTone>
> = {
  order: {
    pending: "amber",
    confirmed: "blue",
    processing: "blue",
    shipped: "indigo",
    delivered: "emerald",
    cancelled: "rose",
    refunded: "slate",
  },
  payment: {
    unpaid: "amber",
    pending: "amber",
    paid: "emerald",
    failed: "rose",
    refunded: "slate",
    cancelled: "rose",
  },
  listing: {
    active: "emerald",
    pending: "amber",
    in_review: "amber",
    approved: "emerald",
    sold: "blue",
    rejected: "rose",
    draft: "slate",
    inactive: "slate",
    hidden: "slate",
  },
  seller: {
    pending: "amber",
    approved: "emerald",
    rejected: "rose",
    suspended: "rose",
  },
  transaction: {
    completed: "emerald",
    paid: "emerald",
    pending: "amber",
    failed: "rose",
    refunded: "slate",
  },
};

const STATUS_LABELS: Record<string, string> = {
  in_review: "In review",
  unpaid: "Unpaid",
};

function normalizeStatus(status: string): string {
  return String(status ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

export function statusLabel(status: string, label?: string): string {
  if (label) return label;
  const key = normalizeStatus(status);
  if (STATUS_LABELS[key]) return STATUS_LABELS[key];
  return key
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function resolveTone(kind: StatusBadgeKind, key: string): BadgeTone {
  if (kind !== "auto") {
    return STATUS_TONES[kind][key] ?? "slate";
  }

  for (const group of Object.values(STATUS_TONES)) {
    if (group[key]) return group[key];
  }
  return "slate";
}

type StatusBadgeProps = {
  status: string;
  kind?: StatusBadgeKind;
  label?: string;
  className?: string;
};

export default function StatusBadge({
  status,
  kind = "auto",
  label,
  className,
}: StatusBadgeProps) {
  const key = normalizeStatus(status);
  const tone = TONES[resolveTone(kind, key)];

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ring-1 ring-inset whitespace-nowrap",
        tone.chip,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 shrink-0 rounded-full", tone.dot)}
      />
      {statusLabel(status, label)}
    </span>
  );
}

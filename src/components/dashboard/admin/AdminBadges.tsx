import {
  Ban,
  CheckCircle2,
  Flag,
  RotateCcw,
  ShieldCheck,
  Star,
} from "lucide-react";
import { cn } from "@/lib/format";
import type { AdminRole } from "@/lib/types/admin";

const ROLE_STYLES: Record<AdminRole, string> = {
  user: "bg-sky-50 text-sky-700 ring-sky-200/80",
  seller: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  admin: "bg-violet-50 text-violet-700 ring-violet-200/80",
};

const ROLE_LABELS: Record<AdminRole, string> = {
  user: "Buyer",
  seller: "Seller",
  admin: "Admin",
};

const ROLE_ICONS: Record<AdminRole, typeof ShieldCheck> = {
  user: CheckCircle2,
  seller: ShieldCheck,
  admin: ShieldCheck,
};

export function RoleBadge({
  role,
  className,
}: {
  role: AdminRole;
  className?: string;
}) {
  const Icon = ROLE_ICONS[role];

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ring-1 ring-inset",
        ROLE_STYLES[role],
        className,
      )}
    >
      <Icon className="size-3" aria-hidden="true" />
      {ROLE_LABELS[role]}
    </span>
  );
}

export function AccountStatusBadge({
  banned,
  className,
}: {
  banned: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ring-1 ring-inset",
        banned
          ? "bg-rose-50 text-rose-700 ring-rose-200/80"
          : "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
        className,
      )}
    >
      {banned ? (
        <Ban className="size-3" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="size-3" aria-hidden="true" />
      )}
      {banned ? "Banned" : "Active"}
    </span>
  );
}

export function FeaturedBadge({
  featured,
  className,
}: {
  featured: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ring-1 ring-inset",
        featured
          ? "bg-amber-50 text-amber-800 ring-amber-200/80"
          : "bg-slate-100 text-slate-600 ring-slate-200/80",
        className,
      )}
    >
      <Star
        className={cn("size-3", featured && "fill-amber-400 text-amber-500")}
        aria-hidden="true"
      />
      {featured ? "Featured" : "Standard"}
    </span>
  );
}

export function ReportedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold leading-none text-rose-700 ring-1 ring-inset ring-rose-200/80",
        className,
      )}
    >
      <Flag className="size-3" aria-hidden="true" />
      Reported
    </span>
  );
}

export function RefundRequestedBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold leading-none text-rose-700 ring-1 ring-inset ring-rose-200/80",
        className,
      )}
    >
      <RotateCcw className="size-3" aria-hidden="true" />
      Refund requested
    </span>
  );
}

export function CategoryStatusBadge({
  active,
  className,
}: {
  active: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ring-1 ring-inset",
        active
          ? "bg-emerald-50 text-emerald-700 ring-emerald-200/80"
          : "bg-slate-100 text-slate-600 ring-slate-200/80",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          active ? "bg-emerald-500" : "bg-slate-400",
        )}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

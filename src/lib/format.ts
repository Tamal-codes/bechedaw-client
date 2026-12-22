export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

const BDT_NUMBER_FORMATTER = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 0,
});

export function formatBDT(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `৳ ${BDT_NUMBER_FORMATTER.format(safe)}`;
}

export function formatCompactBDT(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  if (safe >= 100000) {
    return `৳ ${(safe / 100000).toFixed(safe % 100000 === 0 ? 0 : 1)}L`;
  }
  if (safe >= 1000) {
    return `৳ ${(safe / 1000).toFixed(safe % 1000 === 0 ? 0 : 1)}k`;
  }
  return `৳ ${safe}`;
}

export function formatRelativeTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  const diffMs = Date.now() - date.getTime();
  const absMs = Math.abs(diffMs);
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (absMs < minute) return "Just now";
  if (absMs < hour) {
    const minutes = Math.floor(absMs / minute);
    return diffMs >= 0 ? `${minutes}m ago` : `in ${minutes}m`;
  }
  if (absMs < day) {
    const hours = Math.floor(absMs / hour);
    return diffMs >= 0 ? `${hours}h ago` : `in ${hours}h`;
  }
  if (absMs < 7 * day) {
    const days = Math.floor(absMs / day);
    return diffMs >= 0 ? `${days}d ago` : `in ${days}d`;
  }
  return formatDate(value);
}

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return DATE_FORMATTER.format(date);
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return DATE_TIME_FORMATTER.format(date);
}

export function shortOrderId(
  id: string | undefined,
  orderNumber?: string,
): string {
  if (orderNumber) return orderNumber;
  if (!id) return "#------";
  const cleaned = id.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return cleaned ? `#${cleaned.slice(-6)}` : "#------";
}

export function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
}

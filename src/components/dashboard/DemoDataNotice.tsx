import { Info } from "lucide-react";
import { cn } from "@/lib/format";

type DemoDataNoticeProps = {
  show?: boolean;
  message?: string;
  className?: string;
};

export default function DemoDataNotice({
  show = true,
  message = "Preview data — the live API isn't connected yet, so this page is showing sample data from src/lib/mock for review.",
  className,
}: DemoDataNoticeProps) {
  if (!show) return null;

  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-900",
        className,
      )}
    >
      <Info
        className="mt-0.5 size-4 shrink-0 text-amber-600"
        aria-hidden="true"
      />
      <p>{message}</p>
    </div>
  );
}

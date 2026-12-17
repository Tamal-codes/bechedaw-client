import { Star } from "lucide-react";
import { cn } from "@/lib/format";

type RatingStarsProps = {
  rating: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  showValue?: boolean;
};

const STAR_SIZE: Record<NonNullable<RatingStarsProps["size"]>, string> = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
};

export default function RatingStars({
  rating,
  size = "md",
  className,
  showValue = false,
}: RatingStarsProps) {
  const safeRating = Math.max(0, Math.min(5, Math.round(rating || 0)));

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span
        className="inline-flex items-center gap-0.5"
        role="img"
        aria-label={`${safeRating} out of 5 stars`}
      >
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            aria-hidden="true"
            className={cn(
              STAR_SIZE[size],
              index < safeRating
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-slate-300",
            )}
          />
        ))}
      </span>
      {showValue ? (
        <span className="text-xs font-semibold text-slate-600">
          {safeRating.toFixed(1)}
        </span>
      ) : null}
    </span>
  );
}

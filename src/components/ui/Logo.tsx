import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  /** Wrap the lockup in a link to this href. Pass `null` to render it as plain content. */
  href?: string | null;
  className?: string;
  /** Hide the small "Community marketplace" caption when space is tight. */
  showTagline?: boolean;
  /** "dark" for light backgrounds; "light" for dark backgrounds such as the footer. */
  variant?: "dark" | "light";
};

export function Logo({
  href = "/",
  className = "",
  showTagline = true,
  variant = "dark",
}: LogoProps) {
  const isLight = variant === "light";

  const lockup = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-2xl ring-1 ${
          isLight ? "bg-white ring-white/20" : "bg-brand-50 ring-brand-100"
        }`}
      >
        <Image
          src="/logo/logo.jpg"
          alt=""
          width={630}
          height={460}
          loading="eager"
          className={`h-7 w-auto ${isLight ? "" : "mix-blend-multiply"}`}
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`text-[1.3rem] font-semibold tracking-[-0.045em] ${
            isLight ? "text-white" : "text-ink"
          }`}
        >
          bechedaw
          <span className={isLight ? "text-brand-300" : "text-brand-600"}>
            .com
          </span>
        </span>
        {showTagline ? (
          <span
            className={`mt-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] ${
              isLight ? "text-white/45" : "text-slate-400"
            }`}
          >
            Community marketplace
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!href) return lockup;

  return (
    <Link
      href={href}
      aria-label="Bechedaw.com — go to homepage"
      className={`shrink-0 rounded-2xl outline-none focus-visible:ring-4 ${
        isLight ? "focus-visible:ring-white/25" : "focus-visible:ring-brand-100"
      }`}
    >
      {lockup}
    </Link>
  );
}

export default Logo;

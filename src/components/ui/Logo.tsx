import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  /** Wrap the lockup in a link to this href. Pass `null` to render it as plain content. */
  href?: string | null;
  className?: string;
  /** Hide the small "Community marketplace" caption when space is tight. */
  showTagline?: boolean;
};

export function Logo({
  href = "/",
  className = "",
  showTagline = true,
}: LogoProps) {
  const lockup = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 ring-1 ring-brand-100">
        <Image
          src="/logo/logo.jpg"
          alt=""
          width={630}
          height={460}
          loading="eager"
          className="h-7 w-auto mix-blend-multiply"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[1.3rem] font-semibold tracking-[-0.045em] text-ink">
          bechedaw<span className="text-brand-600">.com</span>
        </span>
        {showTagline ? (
          <span className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-400">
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
      className="shrink-0 rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
    >
      {lockup}
    </Link>
  );
}

export default Logo;

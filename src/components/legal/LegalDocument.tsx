import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Mail,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  panelClass,
  primaryButtonClass,
} from "@/components/dashboard/styles";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import { cn } from "@/lib/format";

export type LegalSection = {
  id: string;
  title: string;
  content: ReactNode;
};

type LegalDocumentProps = {
  eyebrow: string;
  title: string;
  description: string;
  updated: string;
  icon: LucideIcon;
  intro: ReactNode;
  sections: LegalSection[];
  contactNote: ReactNode;
};

export default function LegalDocument({
  eyebrow,
  title,
  description,
  updated,
  icon: Icon,
  intro,
  sections,
  contactNote,
}: LegalDocumentProps) {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-mist">
        <section className="relative overflow-hidden border-b border-brand-100/70">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-40 size-[32rem] rounded-full bg-brand-200/45 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-36 top-24 size-[26rem] rounded-full bg-brand-100/70 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-dot-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]"
          />

          <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 sm:pb-14 sm:pt-16 lg:px-8">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 py-1.5 pl-2 pr-3.5 text-xs font-semibold text-brand-800 shadow-sm backdrop-blur">
                <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-white">
                  <Icon className="size-3" aria-hidden="true" />
                </span>
                {eyebrow}
              </span>

              <h1 className="mt-5 text-balance text-[2.4rem] font-semibold leading-[1.05] tracking-[-0.045em] text-ink sm:text-5xl">
                {title}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                {description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm">
                  <CalendarDays
                    className="size-3.5 text-brand-600"
                    aria-hidden="true"
                  />
                  Last updated: {updated}
                </span>
                <span className="text-xs text-slate-400">
                  Applies to all Bechedaw.com buyers, sellers and visitors in
                  Bangladesh.
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-14">
          <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-10">
            {/* Desktop table of contents */}
            <aside className="hidden lg:block">
              <nav
                aria-label="Table of contents"
                className={cn(panelClass, "sticky top-24 p-5")}
              >
                <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  <BookOpen
                    className="size-3.5 text-brand-600"
                    aria-hidden="true"
                  />
                  On this page
                </p>
                <ol className="mt-4 space-y-1">
                  {sections.map((section, index) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="group flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-sm leading-snug text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
                      >
                        <span className="mt-0.5 text-[11px] font-semibold tabular-nums text-slate-400 transition group-hover:text-brand-500">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span>{section.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>

                <div className="mt-5 rounded-2xl bg-brand-50/70 p-4 ring-1 ring-brand-100">
                  <p className="text-xs font-semibold text-ink">
                    Need a hand?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Questions about this page? Our team is happy to help.
                  </p>
                  <Link
                    href="/contact"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 transition hover:text-brand-800"
                  >
                    Contact support
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </nav>
            </aside>

            <article className="min-w-0 space-y-5">
              <div className={cn(panelClass, "p-6 sm:p-8")}>
                <div className="space-y-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  {intro}
                </div>
              </div>

              {sections.map((section, index) => (
                <section
                  key={section.id}
                  id={section.id}
                  className={cn(panelClass, "scroll-mt-28 p-6 sm:p-8")}
                >
                  <div className="flex items-start gap-3.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-brand-50 text-xs font-bold tabular-nums text-brand-700 ring-1 ring-brand-100">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h2 className="pt-1 text-lg font-semibold tracking-[-0.025em] text-ink sm:text-xl">
                      {section.title}
                    </h2>
                  </div>

                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                    {section.content}
                  </div>
                </section>
              ))}

              <div className="flex flex-col gap-4 rounded-2xl border border-brand-100 bg-brand-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm ring-1 ring-brand-100">
                    <Mail className="size-4" aria-hidden="true" />
                  </span>
                  <div>{contactNote}</div>
                </div>
                <Link
                  href="/contact"
                  className={cn(primaryButtonClass, "shrink-0")}
                >
                  Contact us
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

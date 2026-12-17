import { Sparkles } from "lucide-react";
import Link from "next/link";
import EmptyState from "@/components/dashboard/EmptyState";
import PageHeader from "@/components/dashboard/PageHeader";
import { panelClass, secondaryButtonClass } from "@/components/dashboard/styles";
import { cn } from "@/lib/format";

type SampleSectionProps = {
  title: string;
  description?: string;
  homeHref: string;
  workspaceLabel: string;
};

/**
 * Lightweight placeholder for dashboard sections that aren't built yet.
 * Keeps sidebar navigation usable for every role while the rest of the
 * seller/admin pages are under construction.
 */
export default function SampleSection({
  title,
  description,
  homeHref,
  workspaceLabel,
}: SampleSectionProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={workspaceLabel}
        title={title}
        description={
          description ??
          "This section will live inside the shared dashboard shell once its API and workflows are connected."
        }
      />

      <section className={cn(panelClass, "p-4 sm:p-6")}>
        <EmptyState
          icon={Sparkles}
          title={`${title} is on the way`}
          description="The dashboard shell, navigation, role guards and reusable components are ready. This page is next on the build list."
          action={
            <Link href={homeHref} className={secondaryButtonClass}>
              Back to overview
            </Link>
          }
        />
      </section>
    </div>
  );
}

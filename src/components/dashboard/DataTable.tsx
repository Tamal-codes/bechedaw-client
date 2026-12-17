"use client";

import type { ReactNode } from "react";
import EmptyState from "@/components/dashboard/EmptyState";
import TableSkeleton from "@/components/dashboard/TableSkeleton";
import { panelClass } from "@/components/dashboard/styles";
import { cn } from "@/lib/format";
import { PackageSearch } from "lucide-react";

export type DataTableColumn<T> = {
  key: string;
  header: ReactNode;
  cell: (row: T, index: number) => ReactNode;
  className?: string;
  headerClassName?: string;
  mobileLabel?: string;
  /** How this column appears in the stacked mobile card list. */
  mobile?: "primary" | "full" | "hidden";
};

type DataTableProps<T> = {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T, index: number) => string;
  loading?: boolean;
  skeletonRows?: number;
  emptyState?: ReactNode;
  title?: string;
  description?: string;
  headerAction?: ReactNode;
  footer?: ReactNode;
  className?: string;
};

export default function DataTable<T>({
  columns,
  rows,
  getRowKey,
  loading = false,
  skeletonRows = 5,
  emptyState,
  title,
  description,
  headerAction,
  footer,
  className,
}: DataTableProps<T>) {
  const primaryColumn =
    columns.find((column) => column.mobile === "primary") ??
    columns.find((column) => column.mobile !== "full" && column.mobile !== "hidden") ??
    columns[0];
  const fullColumns = columns.filter(
    (column) => column.mobile === "full" && column !== primaryColumn,
  );
  const metaColumns = columns.filter(
    (column) =>
      column !== primaryColumn &&
      column.mobile !== "full" &&
      column.mobile !== "hidden",
  );

  return (
    <section
      aria-busy={loading}
      className={cn(panelClass, "overflow-hidden", className)}
    >
      {title || description || headerAction ? (
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="min-w-0">
            {title ? (
              <h2 className="text-base font-semibold tracking-[-0.02em] text-ink">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {description}
              </p>
            ) : null}
          </div>
          {headerAction ? (
            <div className="shrink-0">{headerAction}</div>
          ) : null}
        </div>
      ) : null}

      {loading ? (
        <TableSkeleton rows={skeletonRows} columns={columns.length} />
      ) : rows.length === 0 ? (
        <div className="p-4 sm:p-6">
          {emptyState ?? (
            <EmptyState
              icon={PackageSearch}
              title="Nothing here yet"
              description="New items will appear here as soon as they are available."
            />
          )}
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70">
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      className={cn(
                        "whitespace-nowrap px-5 py-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400",
                        column.headerClassName,
                      )}
                    >
                      {column.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, rowIndex) => (
                  <tr
                    key={getRowKey(row, rowIndex)}
                    className="transition hover:bg-brand-50/[0.35]"
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          "px-5 py-4 align-middle text-slate-700",
                          column.className,
                        )}
                      >
                        {column.cell(row, rowIndex)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 bg-slate-50/60 p-3 lg:hidden">
            {rows.map((row, rowIndex) => (
              <li
                key={getRowKey(row, rowIndex)}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
              >
                {primaryColumn ? (
                  <div className="min-w-0">
                    {primaryColumn.cell(row, rowIndex)}
                  </div>
                ) : null}

                {metaColumns.length > 0 ? (
                  <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-3.5">
                    {metaColumns.map((column) => (
                      <div key={column.key} className="min-w-0">
                        <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                          {column.mobileLabel ??
                            (typeof column.header === "string"
                              ? column.header
                              : column.key)}
                        </dt>
                        <dd className="mt-1 min-w-0 text-sm text-slate-700">
                          {column.cell(row, rowIndex)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}

                {fullColumns.length > 0 ? (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3.5">
                    {fullColumns.map((column) => (
                      <div key={column.key}>
                        {column.cell(row, rowIndex)}
                      </div>
                    ))}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </>
      )}

      {footer ? (
        <div className="border-t border-slate-100 px-4 py-4 sm:px-6">
          {footer}
        </div>
      ) : null}
    </section>
  );
}

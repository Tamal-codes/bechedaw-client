"use client";

import { AlertCircle, type LucideIcon } from "lucide-react";
import type {
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/format";

type FieldShellProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
};

function FieldShell({
  id,
  label,
  error,
  hint,
  required,
  children,
}: FieldShellProps) {
  return (
    <div>
      <label htmlFor={id} className="text-xs font-semibold text-ink">
        {label}
        {required ? (
          <span className="text-rose-500" aria-hidden="true">
            {" "}
            *
          </span>
        ) : null}
      </label>
      <div className="mt-2">{children}</div>
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 flex items-start gap-1.5 text-xs font-medium text-rose-600"
        >
          <AlertCircle
            className="mt-px size-3.5 shrink-0"
            aria-hidden="true"
          />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-2 text-xs leading-relaxed text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type TextFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "className"
> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  icon?: LucideIcon;
  trailing?: ReactNode;
};

export function TextField({
  id,
  label,
  error,
  hint,
  icon: Icon,
  trailing,
  required,
  ...inputProps
}: TextFieldProps) {
  const describedBy = error
    ? `${id}-error`
    : hint
      ? `${id}-hint`
      : undefined;

  return (
    <FieldShell
      id={id}
      label={label}
      error={error}
      hint={hint}
      required={required}
    >
      <div className="relative">
        {Icon ? (
          <Icon
            className={cn(
              "pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2",
              error ? "text-rose-400" : "text-slate-400",
            )}
            aria-hidden="true"
          />
        ) : null}
        <input
          {...inputProps}
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-12 w-full rounded-2xl border bg-white text-sm text-ink outline-none transition placeholder:text-slate-400 focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 read-only:bg-slate-50 read-only:text-slate-500",
            Icon ? "pl-11" : "pl-4",
            trailing ? "pr-11" : "pr-4",
            error
              ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
              : "border-slate-200 focus:border-brand-400 focus:ring-brand-100",
          )}
        />
        {trailing ? (
          <span className="absolute right-3.5 top-1/2 flex -translate-y-1/2 items-center text-slate-400">
            {trailing}
          </span>
        ) : null}
      </div>
    </FieldShell>
  );
}

type TextAreaFieldProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "id" | "className"
> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
};

export function TextAreaField({
  id,
  label,
  error,
  hint,
  required,
  rows = 4,
  ...textareaProps
}: TextAreaFieldProps) {
  const describedBy = error
    ? `${id}-error`
    : hint
      ? `${id}-hint`
      : undefined;

  return (
    <FieldShell
      id={id}
      label={label}
      error={error}
      hint={hint}
      required={required}
    >
      <textarea
        {...textareaProps}
        id={id}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "w-full resize-y rounded-2xl border bg-white px-4 py-3.5 text-sm leading-relaxed text-ink outline-none transition placeholder:text-slate-400 focus:ring-4 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500",
          error
            ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
            : "border-slate-200 focus:border-brand-400 focus:ring-brand-100",
        )}
      />
    </FieldShell>
  );
}

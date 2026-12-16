"use client";

import { AlertCircle, Eye, EyeOff, Lock } from "lucide-react";
import {
  useState,
  type ComponentType,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

type IconComponent = ComponentType<{ className?: string }>;

export type AuthFieldProps = {
  id: string;
  label: string;
  icon: IconComponent;
  error?: string;
  hint?: string;
  trailing?: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "className">;

export function AuthField({
  id,
  label,
  icon: Icon,
  error,
  hint,
  trailing,
  ...inputProps
}: AuthFieldProps) {
  const describedBy = error
    ? `${id}-error`
    : hint
      ? `${id}-hint`
      : undefined;

  return (
    <div>
      <label
        htmlFor={id}
        className="text-xs font-semibold text-ink"
      >
        {label} <span className="text-rose-500" aria-hidden="true">*</span>
      </label>

      <div
        className={`group mt-2 flex items-center gap-3 rounded-2xl border px-3.5 transition duration-200 focus-within:bg-white focus-within:ring-4 ${
          error
            ? "border-rose-300 bg-rose-50/40 focus-within:border-rose-400 focus-within:ring-rose-100"
            : "border-slate-200 bg-slate-50/70 focus-within:border-brand-400 focus-within:ring-brand-100"
        }`}
      >
        <Icon
          className={`size-[18px] shrink-0 transition ${
            error
              ? "text-rose-400"
              : "text-slate-400 group-focus-within:text-brand-600"
          }`}
        />
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="h-12 w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-slate-400 disabled:opacity-60 sm:text-sm"
          {...inputProps}
        />
        {trailing}
      </div>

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
        <p id={`${id}-hint`} className="mt-2 text-xs text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export type PasswordFieldProps = Omit<
  AuthFieldProps,
  "type" | "icon" | "trailing"
>;

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <AuthField
      {...props}
      type={visible ? "text" : "password"}
      icon={Lock}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="grid size-8 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {visible ? (
            <EyeOff className="size-[18px]" aria-hidden="true" />
          ) : (
            <Eye className="size-[18px]" aria-hidden="true" />
          )}
        </button>
      }
    />
  );
}

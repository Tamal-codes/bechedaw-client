"use client";

import { ArrowUpRight, Check, LoaderCircle, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthField, PasswordField } from "@/components/auth/AuthField";
import { AuthErrorAlert } from "@/components/auth/AuthFeedback";
import { primaryButtonClass, textLinkClass } from "@/components/auth/auth-styles";
import { AuthApiError, getDashboardPath, signIn } from "@/lib/auth-api";
import { validateLogin, type LoginErrors } from "@/lib/auth-validation";

function focusField(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const clearError = (field: keyof LoginErrors) => {
    setErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current,
    );
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const nextErrors = validateLogin({ email, password });
    setErrors(nextErrors);

    const firstInvalid = nextErrors.email
      ? "login-email"
      : nextErrors.password
        ? "login-password"
        : null;
    if (firstInvalid) {
      focusField(firstInvalid);
      return;
    }

    setSubmitting(true);

    try {
      const response = await signIn({
        email: email.trim(),
        password,
        rememberMe: remember,
      });
      router.push(getDashboardPath(response.user));
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof AuthApiError
          ? error.message
          : "We couldn't sign you in right now. Please try again.",
      );
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div>
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-700">
          <span aria-hidden="true" className="h-px w-6 bg-brand-300" />
          Account access
        </span>
        <h1 className="mt-3 text-balance text-[2.1rem] font-semibold leading-[1.05] tracking-[-0.045em] text-ink sm:text-[2.5rem]">
          Welcome back.
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500 sm:text-[15px]">
          Log in to manage your orders, saved finds and seller tools.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-busy={submitting}
        className="mt-8"
      >
        <div className="space-y-4">
          <AuthField
            id="login-email"
            label="Email address"
            icon={Mail}
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="you@example.com"
            required
            disabled={submitting}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearError("email");
            }}
            error={errors.email}
          />

          <PasswordField
            id="login-password"
            label="Password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
            disabled={submitting}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              clearError("password");
            }}
            error={errors.password}
          />
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <label className="group inline-flex cursor-pointer select-none items-center gap-2.5 text-sm text-slate-600">
            <input
              type="checkbox"
              name="rememberMe"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              disabled={submitting}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={`grid size-[18px] place-items-center rounded-md border text-white transition duration-200 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-100 ${
                remember
                  ? "border-brand-600 bg-brand-600"
                  : "border-slate-300 bg-white group-hover:border-brand-300"
              }`}
            >
              {remember ? (
                <Check className="size-3.5" strokeWidth={3} />
              ) : null}
            </span>
            Keep me signed in
          </label>
          <Link href="/contact" className={`rounded-sm text-sm ${textLinkClass}`}>
            Need help?
          </Link>
        </div>

        <div className="mt-6">
          <AuthErrorAlert message={formError} />
          <button
            type="submit"
            disabled={submitting}
            className={primaryButtonClass}
          >
            {submitting ? (
              <>
                <LoaderCircle
                  className="size-4 animate-spin"
                  aria-hidden="true"
                />
                Signing in...
              </>
            ) : (
              <>
                Log in
                <ArrowUpRight
                  className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </>
            )}
          </button>
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck
            className="size-3.5 text-emerald-500"
            aria-hidden="true"
          />
          Protected by secure, encrypted sessions
        </p>
      </form>

      <div className="mt-7 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">
        <p>
          New to Bechedaw?{" "}
          <Link href="/register" className={textLinkClass}>
            Create an account
          </Link>
        </p>
        <p className="mt-2 text-xs text-slate-400">
          Have something to sell?{" "}
          <Link
            href="/register?role=seller"
            className="rounded-sm font-semibold text-slate-600 underline-offset-4 transition hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Open a seller account
          </Link>
        </p>
      </div>
    </div>
  );
}

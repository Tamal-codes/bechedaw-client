"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  LoaderCircle,
  Mail,
  ShoppingBag,
  Store,
  Upload,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { AuthField, PasswordField } from "@/components/auth/AuthField";
import { AuthErrorAlert } from "@/components/auth/AuthFeedback";
import {
  primaryButtonClass,
  secondaryButtonClass,
  textLinkClass,
} from "@/components/auth/auth-styles";
import {
  AuthApiError,
  isEmailTakenError,
  signUp,
} from "@/lib/auth-api";
import {
  getPasswordChecks,
  validateProfilePhotoFile,
  validateRegistration,
  type AuthIntent,
  type RegisterErrors,
} from "@/lib/auth-validation";

type RegisterFormProps = {
  initialRole?: AuthIntent;
};

type PhotoState = {
  dataUrl: string;
  fileName: string;
};

type CreatedAccount = {
  firstName: string;
  email: string;
  intent: AuthIntent;
};

const ROLE_OPTIONS = [
  {
    value: "buy" as const,
    title: "Buy",
    description: "Browse, save and buy pre-loved finds.",
    icon: ShoppingBag,
  },
  {
    value: "sell" as const,
    title: "Sell",
    description: "Open a seller account. Admin approval required.",
    icon: Store,
  },
];

const FIELD_ORDER: Array<[keyof RegisterErrors, string]> = [
  ["name", "register-name"],
  ["email", "register-email"],
  ["photo", "register-photo-button"],
  ["password", "register-password"],
  ["confirmPassword", "register-confirm-password"],
];

function focusField(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

export default function RegisterForm({
  initialRole = "buy",
}: RegisterFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [intent, setIntent] = useState<AuthIntent>(initialRole);
  const [photo, setPhoto] = useState<PhotoState | null>(null);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CreatedAccount | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const passwordChecks = getPasswordChecks(password);
  const passwordsMatch =
    confirmPassword.length > 0 && confirmPassword === password;

  const clearFieldError = (field: keyof RegisterErrors) => {
    setErrors((current) =>
      current[field] ? { ...current, [field]: undefined } : current,
    );
    setFormError(null);
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const fileError = validateProfilePhotoFile(file);
    if (fileError) {
      setErrors((current) => ({ ...current, photo: fileError }));
      focusField("register-photo-button");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhoto({ dataUrl: reader.result, fileName: file.name });
        clearFieldError("photo");
      } else {
        setErrors((current) => ({
          ...current,
          photo: "We couldn't read that image. Please choose another file.",
        }));
      }
    };
    reader.onerror = () => {
      setErrors((current) => ({
        ...current,
        photo: "We couldn't read that image. Please choose another file.",
      }));
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhoto(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    focusField("register-photo-button");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const nextErrors = validateRegistration({
      name,
      email,
      password,
      confirmPassword,
      hasPhoto: Boolean(photo),
    });
    setErrors(nextErrors);

    const firstInvalid = FIELD_ORDER.find(([field]) => nextErrors[field]);
    if (firstInvalid) {
      focusField(firstInvalid[1]);
      return;
    }
    if (!photo) return;

    setSubmitting(true);

    try {
      await signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        image: photo.dataUrl,
        role: intent === "sell" ? "seller" : "user",
      });
      const firstName = name.trim().split(/\s+/)[0] ?? "";
      setCreated({ firstName, email: email.trim(), intent });
    } catch (error) {
      if (error instanceof AuthApiError) {
        if (isEmailTakenError(error) || error.code === "INVALID_EMAIL") {
          setErrors((current) => ({ ...current, email: error.message }));
          focusField("register-email");
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError(
          "We couldn't create your account right now. Please try again.",
        );
      }
      setSubmitting(false);
    }
  };

  if (created) {
    const isSeller = created.intent === "sell";

    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        role="status"
        aria-live="polite"
      >
        <span className="grid size-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
          <CheckCircle2 className="size-8" aria-hidden="true" />
        </span>

        <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-700 ring-1 ring-brand-100">
          {isSeller ? "Seller account created" : "Buyer account created"}
        </p>

        <h1 className="mt-4 text-balance text-[2.1rem] font-semibold leading-[1.05] tracking-[-0.045em] text-ink sm:text-[2.5rem]">
          Welcome{created.firstName ? `, ${created.firstName}` : ""}!
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-[15px]">
          {isSeller ? (
            <>
              Your seller account for{" "}
              <span className="font-medium text-slate-700">
                {created.email}
              </span>{" "}
              is ready to be reviewed by our team.
            </>
          ) : (
            <>
              Your buyer account for{" "}
              <span className="font-medium text-slate-700">
                {created.email}
              </span>{" "}
              is ready. Time to find something good.
            </>
          )}
        </p>

        <div
          className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-xs leading-relaxed ${
            isSeller
              ? "border-amber-200 bg-amber-50/80 text-amber-900"
              : "border-brand-100 bg-brand-50/80 text-brand-900"
          }`}
        >
          {isSeller ? (
            <Clock
              className="mt-0.5 size-4 shrink-0 text-amber-600"
              aria-hidden="true"
            />
          ) : (
            <ShoppingBag
              className="mt-0.5 size-4 shrink-0 text-brand-600"
              aria-hidden="true"
            />
          )}
          <p>
            {isSeller ? (
              <>
                <span className="font-semibold">Pending admin approval.</span>{" "}
                You can log in right away, but listing tools unlock once an
                admin approves your seller account.
              </>
            ) : (
              <>
                <span className="font-semibold">
                  You&apos;re all set to shop.
                </span>{" "}
                Save favorites, place orders and leave reviews from your buyer
                dashboard.
              </>
            )}
          </p>
        </div>

        <div className="mt-7 space-y-3">
          <Link href="/login" className={primaryButtonClass}>
            Continue to log in
            <ArrowUpRight
              className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <Link href="/" className={secondaryButtonClass}>
            Back to home
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <div>
      <div>
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-700">
          <span aria-hidden="true" className="h-px w-6 bg-brand-300" />
          Join Bechedaw
        </span>
        <h1 className="mt-3 text-balance text-[2.1rem] font-semibold leading-[1.05] tracking-[-0.045em] text-ink sm:text-[2.5rem]">
          Create your account.
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500 sm:text-[15px]">
          One account to shop pre-loved finds or sell the things you no longer
          need.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-busy={submitting}
        className="mt-7"
      >
        <div className="space-y-4">
          {/* Profile photo */}
          <div>
            <div
              className={`flex items-center gap-4 rounded-2xl border p-3.5 transition ${
                errors.photo
                  ? "border-rose-300 bg-rose-50/40"
                  : "border-slate-200 bg-slate-50/70"
              }`}
            >
              <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                {photo ? (
                  <span
                    role="img"
                    aria-label="Profile photo preview"
                    className="size-full bg-cover bg-center"
                    style={{ backgroundImage: `url("${photo.dataUrl}")` }}
                  />
                ) : (
                  <User className="size-6" aria-hidden="true" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-ink">
                  Profile photo{" "}
                  <span className="text-rose-500" aria-hidden="true">
                    *
                  </span>
                </p>
                <p className="mt-0.5 truncate text-[11px] text-slate-500">
                  {photo
                    ? photo.fileName
                    : "JPG, PNG or WebP · up to 2 MB"}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <button
                    id="register-photo-button"
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={submitting}
                    aria-describedby={
                      errors.photo ? "register-photo-error" : undefined
                    }
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-ink transition hover:border-brand-200 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 disabled:opacity-60"
                  >
                    <Upload className="size-3.5" aria-hidden="true" />
                    {photo ? "Change photo" : "Upload photo"}
                  </button>
                  {photo ? (
                    <button
                      type="button"
                      onClick={removePhoto}
                      disabled={submitting}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 disabled:opacity-60"
                    >
                      <X className="size-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  ) : null}
                </div>
              </div>

              <input
                ref={fileInputRef}
                id="register-photo"
                type="file"
                name="profileImage"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={handlePhotoChange}
              />
            </div>

            {errors.photo ? (
              <p
                id="register-photo-error"
                role="alert"
                className="mt-2 flex items-start gap-1.5 text-xs font-medium text-rose-600"
              >
                <AlertCircle
                  className="mt-px size-3.5 shrink-0"
                  aria-hidden="true"
                />
                {errors.photo}
              </p>
            ) : null}
          </div>

          <AuthField
            id="register-name"
            label="Full name"
            icon={User}
            type="text"
            name="name"
            autoComplete="name"
            placeholder="e.g. Ayesha Rahman"
            required
            disabled={submitting}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearFieldError("name");
            }}
            error={errors.name}
          />

          <AuthField
            id="register-email"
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
              clearFieldError("email");
            }}
            error={errors.email}
          />

          <div>
            <PasswordField
              id="register-password"
              label="Password"
              name="password"
              autoComplete="new-password"
              placeholder="Create a password"
              required
              disabled={submitting}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearFieldError("password");
                if (errors.confirmPassword) {
                  clearFieldError("confirmPassword");
                }
              }}
              error={errors.password}
            />

            <ul
              className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5"
              aria-label="Password requirements"
            >
              {passwordChecks.map((check) => (
                <li
                  key={check.key}
                  className={`inline-flex items-center gap-1.5 text-[11px] font-medium transition-colors ${
                    check.met ? "text-emerald-600" : "text-slate-400"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid size-3.5 place-items-center rounded-full border transition ${
                      check.met
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-slate-300"
                    }`}
                  >
                    {check.met ? (
                      <Check className="size-2.5" strokeWidth={3} />
                    ) : null}
                  </span>
                  {check.label}
                  <span className="sr-only">
                    {check.met ? " — met" : " — not met"}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <PasswordField
              id="register-confirm-password"
              label="Confirm password"
              name="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              required
              disabled={submitting}
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                clearFieldError("confirmPassword");
              }}
              error={errors.confirmPassword}
            />

            {passwordsMatch ? (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <Check
                  className="size-3.5"
                  strokeWidth={3}
                  aria-hidden="true"
                />
                Passwords match
              </p>
            ) : null}
          </div>

          {/* Buy or Sell */}
          <fieldset className="pt-1">
            <legend className="text-xs font-semibold text-ink">
              I want to{" "}
              <span className="text-rose-500" aria-hidden="true">
                *
              </span>
            </legend>

            <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
              {ROLE_OPTIONS.map((option) => {
                const selected = intent === option.value;

                return (
                  <label
                    key={option.value}
                    className={`group relative flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 pr-8 transition duration-200 focus-within:ring-4 focus-within:ring-brand-100 ${
                      selected
                        ? "border-brand-500 bg-brand-50/70 shadow-sm"
                        : "border-slate-200 bg-white hover:border-brand-200 hover:bg-slate-50/70"
                    }`}
                  >
                    <input
                      type="radio"
                      name="intent"
                      value={option.value}
                      checked={selected}
                      onChange={() => {
                        setIntent(option.value);
                        setFormError(null);
                      }}
                      disabled={submitting}
                      className="sr-only"
                    />
                    <span
                      className={`grid size-10 shrink-0 place-items-center rounded-xl transition ${
                        selected
                          ? "bg-brand-600 text-white shadow-md shadow-brand-600/25"
                          : "bg-slate-100 text-slate-500 group-hover:bg-brand-50 group-hover:text-brand-600"
                      }`}
                    >
                      <option.icon
                        className="size-[18px]"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-ink">
                        {option.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
                        {option.description}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`absolute right-3 top-3 grid size-4 place-items-center rounded-full border transition ${
                        selected
                          ? "border-brand-600 bg-brand-600 text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {selected ? (
                        <Check className="size-2.5" strokeWidth={3} />
                      ) : null}
                    </span>
                  </label>
                );
              })}
            </div>

            <AnimatePresence initial={false}>
              {intent === "sell" ? (
                <motion.div
                  key="seller-note"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-900">
                    <Clock
                      className="mt-0.5 size-4 shrink-0 text-amber-600"
                      aria-hidden="true"
                    />
                    <p>
                      <span className="font-semibold">
                        Seller accounts need admin approval.
                      </span>{" "}
                      You can log in right away, but listing tools unlock once
                      our team approves your account.
                    </p>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </fieldset>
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
                Creating account...
              </>
            ) : (
              <>
                {intent === "sell"
                  ? "Create seller account"
                  : "Create buyer account"}
                <ArrowUpRight
                  className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </>
            )}
          </button>
        </div>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-400">
          By creating an account, you agree to our{" "}
          <Link
            href="/terms"
            className="font-medium text-slate-500 underline decoration-slate-300 underline-offset-2 transition hover:text-brand-700"
          >
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="font-medium text-slate-500 underline decoration-slate-300 underline-offset-2 transition hover:text-brand-700"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </form>

      <p className="mt-6 border-t border-slate-100 pt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className={textLinkClass}>
          Log in
        </Link>
      </p>
    </div>
  );
}

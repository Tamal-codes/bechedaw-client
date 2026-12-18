"use client";

import {
  ChevronDown,
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  Mail,
  MessageSquareText,
  MessagesSquare,
  Send,
  ShieldCheck,
  User,
} from "lucide-react";
import {
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
} from "react";
import { toast } from "sonner";

type FormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;
type Status = "idle" | "submitting" | "success";
type FieldElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

const FIELD_ORDER: (keyof FormValues)[] = [
  "name",
  "email",
  "subject",
  "message",
];

const EMPTY_VALUES: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const SUBJECTS = [
  "General question",
  "Buying & orders",
  "Selling on Bechedaw",
  "Payments & refunds",
  "Report a problem",
];

const MESSAGE_MIN = 10;
const MESSAGE_MAX = 800;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(
  field: keyof FormValues,
  values: FormValues,
): string | undefined {
  const value = values[field].trim();

  switch (field) {
    case "name":
      if (!value) return "Please enter your full name.";
      if (value.length < 2) return "Your name should be at least 2 characters.";
      return;
    case "email":
      if (!value) return "Please enter your email address.";
      if (!EMAIL_PATTERN.test(value)) {
        return "Enter a valid email address, like name@example.com.";
      }
      return;
    case "subject":
      if (!value) return "Please choose a topic.";
      return;
    case "message":
      if (!value) return "Please write a short message.";
      if (value.length < MESSAGE_MIN) {
        return `Please add a little more detail (at least ${MESSAGE_MIN} characters).`;
      }
      if (value.length > MESSAGE_MAX) {
        return `Please keep your message under ${MESSAGE_MAX} characters.`;
      }
      return;
  }
}

function validateAll(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  for (const field of FIELD_ORDER) {
    const message = validateField(field, values);
    if (message) errors[field] = message;
  }
  return errors;
}

function fieldWrapperClass(hasError: boolean, alignTop = false) {
  return `${alignTop ? "items-start" : "items-center"} group mt-2 flex gap-3 rounded-2xl border px-3.5 transition duration-200 focus-within:bg-white focus-within:ring-4 ${
    hasError
      ? "border-rose-300 bg-rose-50/40 focus-within:border-rose-400 focus-within:ring-rose-100"
      : "border-slate-200 bg-slate-50/70 focus-within:border-brand-400 focus-within:ring-brand-100"
  }`;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p
      id={`${id}-error`}
      role="alert"
      className="mt-2 flex items-start gap-1.5 text-xs font-medium text-rose-600"
    >
      <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [submitted, setSubmitted] = useState<{
    name: string;
    email: string;
  } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleChange = (
    event: ChangeEvent<FieldElement>,
  ) => {
    const field = event.target.name as keyof FormValues;
    const value = event.target.value;

    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      const message = validateField(field, { ...values, [field]: value });
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  const handleBlur = (event: FocusEvent<FieldElement>) => {
    const field = event.target.name as keyof FormValues;
    if (!values[field].trim() && !errors[field]) return;

    const message = validateField(field, values);
    setErrors((current) => {
      const next = { ...current };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;

    const nextErrors = validateAll(values);
    setErrors(nextErrors);

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    setStatus("submitting");
    const snapshot = {
      name: values.name.trim(),
      email: values.email.trim(),
    };

    // UI-only submission: simulate a short network round-trip.
    await new Promise((resolve) => setTimeout(resolve, 750));

    setSubmitted(snapshot);
    setValues(EMPTY_VALUES);
    setErrors({});
    setStatus("success");
    toast.success("Message sent — we'll get back to you soon.");
  };

  const resetForm = () => {
    setStatus("idle");
    setSubmitted(null);
    setErrors({});
    setValues(EMPTY_VALUES);
  };

  if (status === "success" && submitted) {
    const firstName = submitted.name.split(/\s+/)[0] || submitted.name;

    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center justify-center rounded-2xl border border-emerald-200/80 bg-emerald-50/50 px-6 py-10 text-center sm:px-8 sm:py-12"
      >
        <span className="grid size-14 place-items-center rounded-full bg-white text-emerald-600 shadow-[0_14px_30px_-16px_rgba(5,150,105,0.6)] ring-1 ring-emerald-100">
          <CircleCheck className="size-7" strokeWidth={1.9} aria-hidden="true" />
        </span>
        <h3 className="mt-5 text-xl font-semibold tracking-[-0.025em] text-ink">
          Message sent!
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
          Thanks, {firstName}. We&apos;ve received your message and will get
          back to you at{" "}
          <span className="break-all font-semibold text-ink">
            {submitted.email}
          </span>{" "}
          within one business day.
        </p>
        <button
          type="button"
          onClick={resetForm}
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-brand-200 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/15"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      noValidate
      aria-busy={status === "submitting"}
      onSubmit={handleSubmit}
      className="text-left"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Full name */}
        <div>
          <label htmlFor="contact-name" className="text-xs font-semibold text-ink">
            Full name <span className="text-rose-500" aria-hidden="true">*</span>
          </label>
          <div className={fieldWrapperClass(!!errors.name)}>
            <User
              aria-hidden="true"
              className={`size-[18px] shrink-0 transition ${
                errors.name
                  ? "text-rose-400"
                  : "text-slate-400 group-focus-within:text-brand-600"
              }`}
            />
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Ayesha Rahman"
              value={values.name}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              className="h-12 w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-slate-400 sm:text-sm"
            />
          </div>
          <FieldError id="contact-name" message={errors.name} />
        </div>

        {/* Email */}
        <div>
          <label htmlFor="contact-email" className="text-xs font-semibold text-ink">
            Email address <span className="text-rose-500" aria-hidden="true">*</span>
          </label>
          <div className={fieldWrapperClass(!!errors.email)}>
            <Mail
              aria-hidden="true"
              className={`size-[18px] shrink-0 transition ${
                errors.email
                  ? "text-rose-400"
                  : "text-slate-400 group-focus-within:text-brand-600"
              }`}
            />
            <input
              id="contact-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "contact-email-error" : undefined}
              className="h-12 w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-slate-400 sm:text-sm"
            />
          </div>
          <FieldError id="contact-email" message={errors.email} />
        </div>
      </div>

      {/* Topic */}
      <div className="mt-4">
        <label htmlFor="contact-subject" className="text-xs font-semibold text-ink">
          What can we help with? <span className="text-rose-500" aria-hidden="true">*</span>
        </label>
        <div className={fieldWrapperClass(!!errors.subject)}>
          <MessagesSquare
            aria-hidden="true"
            className={`size-[18px] shrink-0 transition ${
              errors.subject
                ? "text-rose-400"
                : "text-slate-400 group-focus-within:text-brand-600"
            }`}
          />
          <select
            id="contact-subject"
            name="subject"
            value={values.subject}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={errors.subject ? true : undefined}
            aria-describedby={
              errors.subject ? "contact-subject-error" : undefined
            }
            className={`h-12 w-full min-w-0 appearance-none bg-transparent pr-1 text-base outline-none sm:text-sm ${
              values.subject ? "text-ink" : "text-slate-400"
            }`}
          >
            <option value="" disabled>
              Choose a topic…
            </option>
            {SUBJECTS.map((subject) => (
              <option key={subject} value={subject} className="text-ink">
                {subject}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none size-4 shrink-0 text-slate-400"
          />
        </div>
        <FieldError id="contact-subject" message={errors.subject} />
      </div>

      {/* Message */}
      <div className="mt-4">
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="contact-message"
            className="text-xs font-semibold text-ink"
          >
            Message <span className="text-rose-500" aria-hidden="true">*</span>
          </label>
          <span
            aria-hidden="true"
            className="text-[11px] font-medium tabular-nums text-slate-400"
          >
            {values.message.length}/{MESSAGE_MAX}
          </span>
        </div>
        <div className={fieldWrapperClass(!!errors.message, true)}>
          <MessageSquareText
            aria-hidden="true"
            className={`mt-3.5 size-[18px] shrink-0 transition ${
              errors.message
                ? "text-rose-400"
                : "text-slate-400 group-focus-within:text-brand-600"
            }`}
          />
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            maxLength={MESSAGE_MAX}
            placeholder="Tell us a little about what you need…"
            value={values.message}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={
              errors.message ? "contact-message-error" : undefined
            }
            className="min-h-[7.5rem] w-full min-w-0 resize-y bg-transparent py-3 text-base leading-relaxed text-ink outline-none placeholder:text-slate-400 sm:text-sm"
          />
        </div>
        <FieldError id="contact-message" message={errors.message} />
      </div>

      <div className="mt-6 flex flex-col-reverse gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500 sm:max-w-[19rem]">
          <ShieldCheck
            className="mt-0.5 size-4 shrink-0 text-brand-600"
            aria-hidden="true"
          />
          We only use your details to reply to this message. No spam, ever.
        </p>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="group inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-brand-600 px-7 text-sm font-semibold text-white shadow-xl shadow-brand-600/25 transition hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-brand-600/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/25 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 sm:w-auto"
        >
          {status === "submitting" ? (
            <>
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
              Sending…
            </>
          ) : (
            <>
              Send message
              <Send
                className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </div>
    </form>
  );
}

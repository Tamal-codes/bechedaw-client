import { ArrowUpRight, ChevronDown, CircleHelp } from "lucide-react";

const FAQS = [
  {
    question: "How do I become a verified seller?",
    answer:
      "Register and choose \u201cI want to Sell\u201d, or apply from your dashboard. Our admin team reviews your details and approves your seller account before you can start listing.",
  },
  {
    question: "How are listings checked before they go live?",
    answer:
      "Every new listing is reviewed by an admin for accurate photos, description, price and condition. Once approved, it appears on the marketplace \u2014 if something needs fixing, we\u2019ll let you know.",
  },
  {
    question: "Which payment methods can I use?",
    answer:
      "Checkout is protected through verified payment gateways, including Stripe and SSLCommerz. Always pay through Bechedaw \u2014 never send money outside the platform.",
  },
  {
    question: "When can I leave a review?",
    answer:
      "Once your order is marked as delivered, you can rate your seller and leave a review from your dashboard. Your feedback helps build trust scores for the whole community.",
  },
  {
    question: "How do I report a listing or a problem?",
    answer:
      "Send us a message using the form and choose \u201cReport a problem\u201d, or email us directly. Include the listing link or order number if you have it, and we\u2019ll look into it right away.",
  },
];

export default function ContactFaq() {
  return (
    <section
      aria-labelledby="contact-faq-title"
      className="relative isolate overflow-hidden bg-gradient-to-b from-white via-mist/70 to-white pb-14 pt-14 sm:pb-16 sm:pt-16 lg:pb-20 lg:pt-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-dot-grid opacity-25 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-20 -z-10 size-[24rem] rounded-full bg-brand-200/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-10 -z-10 size-[22rem] rounded-full bg-violet-200/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700 shadow-sm backdrop-blur">
              <CircleHelp className="size-3.5" aria-hidden="true" />
              Quick answers
            </span>
            <h2
              id="contact-faq-title"
              className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-4xl"
            >
              Answers before you ask.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600">
              The quickest way to get unstuck. Can&apos;t find what you need?
              Send us a message and a real person will help you out.
            </p>
            <a
              href="#contact-form"
              className="group mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-brand-200 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/15"
            >
              Send us a message
              <ArrowUpRight
                className="size-4 text-brand-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>

          <div className="space-y-3.5">
            {FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-slate-200/80 bg-white px-5 shadow-[0_18px_50px_-40px_rgba(11,23,69,0.35)] transition duration-300 open:border-brand-200 open:shadow-soft hover:border-brand-200 sm:px-6"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-[15px] font-semibold tracking-[-0.015em] text-ink transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/20 [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-slate-50 text-slate-500 ring-1 ring-slate-200/80 transition duration-300 group-open:rotate-180 group-open:bg-brand-600 group-open:text-white group-open:ring-brand-600"
                  >
                    <ChevronDown className="size-4" />
                  </span>
                </summary>
                <p className="max-w-2xl pb-5 pr-6 text-sm leading-relaxed text-slate-600 sm:pr-10">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

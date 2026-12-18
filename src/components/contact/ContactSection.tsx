import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import ContactForm from "@/components/contact/ContactForm";

type Channel = {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  href?: string;
};

const CHANNELS: Channel[] = [
  {
    icon: Mail,
    label: "Email us",
    value: "tohidulislamtamal@gmail.com",
    hint: "Best for detailed questions",
    href: "mailto:tohidulislamtamal@gmail.com",
  },
  {
    icon: Phone,
    label: "Call us",
    value: "01780319876",
    hint: "Fastest for urgent order questions",
    href: "tel:+8801780319876",
  },
  {
    icon: MapPin,
    label: "Based in",
    value: "Dhanmondi 27, Dhaka 1209, Bangladesh",
    hint: "Serving communities across Bangladesh",
  },
  {
    icon: Clock,
    label: "Support hours",
    value: "Sat–Thu · 9:00 AM – 8:00 PM",
    hint: "Bangladesh Standard Time (GMT+6)",
  },
];

const QUICK_LINKS = [
  { label: "Browse listings", href: "/listings" },
  { label: "Become a seller", href: "/register?role=seller" },
];

export default function ContactSection() {
  return (
    <section
      aria-labelledby="contact-form-title"
      className="relative isolate bg-white pb-16 sm:pb-20 lg:pb-24"
    >
      <div className="relative z-10 mx-auto -mt-16 max-w-7xl px-4 sm:-mt-20 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
          {/* Direct contact details */}
          <div className="relative isolate flex h-full flex-col overflow-hidden rounded-[2rem] bg-brand-950 p-6 text-white shadow-[0_30px_80px_-40px_rgba(11,23,69,0.65)] ring-1 ring-brand-900 sm:p-8 lg:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-28 size-[22rem] rounded-full bg-brand-600/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -left-20 size-[18rem] rounded-full bg-brand-500/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-dot-grid-light opacity-35 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
            />

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85 ring-1 ring-white/15">
                <Sparkles className="size-3.5 text-brand-200" aria-hidden="true" />
                Contact details
              </span>
              <h2 className="mt-5 text-balance text-2xl font-semibold leading-tight tracking-[-0.03em] text-white sm:text-3xl">
                Prefer to reach out directly?
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/70">
                Pick whichever suits you best. Send a quick email, give us a
                call during support hours, or use the form — we&apos;ll take it
                from there.
              </p>

              <ul className="mt-7 space-y-3">
                {CHANNELS.map((channel) => {
                  const Icon = channel.icon;
                  const content = (
                    <>
                      <span
                        aria-hidden="true"
                        className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/[0.07] text-brand-200 ring-1 ring-inset ring-white/10 transition duration-300 group-hover/channel:bg-brand-600 group-hover/channel:text-white group-hover/channel:ring-brand-500"
                      >
                        <Icon className="size-5" strokeWidth={1.9} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                          {channel.label}
                        </span>
                        <span className="mt-1 block break-words text-sm font-semibold text-white sm:text-[15px]">
                          {channel.value}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-white/55">
                          {channel.hint}
                        </span>
                      </span>
                    </>
                  );
                  const className =
                    "group/channel flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition duration-300 hover:border-white/20 hover:bg-white/[0.09]";

                  return (
                    <li key={channel.label}>
                      {channel.href ? (
                        <a
                          href={channel.href}
                          className={`${className} focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/25`}
                        >
                          {content}
                        </a>
                      ) : (
                        <div className={className}>{content}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="relative mt-8 flex flex-wrap items-center gap-2.5 pt-1 lg:mt-auto lg:pt-8">
              {QUICK_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group inline-flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-4 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:-translate-y-0.5 hover:bg-white hover:text-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/25"
                >
                  {link.label}
                  <ArrowUpRight
                    className="size-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>

          {/* Message form */}
          <div
            id="contact-form"
            className="relative flex h-full scroll-mt-28 flex-col rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-[0_30px_80px_-46px_rgba(11,23,69,0.45)] sm:p-8 lg:p-9"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand-400 to-transparent"
            />

            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-brand-50/80 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700">
                <Send className="size-3.5" aria-hidden="true" />
                Send a message
              </span>
              <h2
                id="contact-form-title"
                className="mt-4 text-balance text-2xl font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-3xl"
              >
                Tell us what you need.
              </h2>
              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-slate-600">
                Fill in the form and we&apos;ll reply to the email you provide —
                usually within one business day.
              </p>
            </div>

            <div className="mt-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

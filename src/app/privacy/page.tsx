import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import LegalDocument, {
  type LegalSection,
} from "@/components/legal/LegalDocument";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Bechedaw.com collects, uses, shares and protects your personal information on our community marketplace in Bangladesh.",
};

const LAST_UPDATED = "20 December 2026";

const LIST_CLASS = "list-disc space-y-2 pl-5 marker:text-brand-300";
const STRONG_CLASS = "font-semibold text-ink";
const LINK_CLASS =
  "font-semibold text-brand-700 underline-offset-2 hover:underline";

const SECTIONS: LegalSection[] = [
  {
    id: "data-we-collect",
    title: "Data we collect",
    content: (
      <>
        <p>
          We collect only the information we need to run the marketplace and
          keep it safe:
        </p>
        <ul className={LIST_CLASS}>
          <li>
            <strong className={STRONG_CLASS}>Account details</strong> — your
            name, email address, password (stored securely), profile photo,
            phone number and account role.
          </li>
          <li>
            <strong className={STRONG_CLASS}>Seller information</strong> —
            business name and description, national ID or verification
            document, contact details and payout information.
          </li>
          <li>
            <strong className={STRONG_CLASS}>Listings and orders</strong> —
            item descriptions, photos, prices, messages, orders, reviews and
            support conversations.
          </li>
          <li>
            <strong className={STRONG_CLASS}>Delivery details</strong> — the
            recipient name, phone number and delivery address you give when
            placing an order.
          </li>
          <li>
            <strong className={STRONG_CLASS}>Payment information</strong> —
            transaction status, amount, currency and limited reference details
            from Stripe. We do not store full card numbers.
          </li>
          <li>
            <strong className={STRONG_CLASS}>Technical information</strong> —
            IP address, device and browser type, pages visited, approximate
            location and cookie identifiers.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use-data",
    title: "How we use your data",
    content: (
      <>
        <p>We use your information for the following purposes:</p>
        <ul className={LIST_CLASS}>
          <li>
            Create and manage your account and show the right dashboard for
            your role.
          </li>
          <li>
            Verify sellers, moderate listings and prevent fraud, abuse and
            prohibited activity.
          </li>
          <li>
            Process orders, share delivery details with the seller and provide
            customer support.
          </li>
          <li>
            Process payments, refunds and seller payouts through Stripe.
          </li>
          <li>
            Send service messages such as order updates, and — with your
            consent — occasional marketplace news you can opt out of.
          </li>
          <li>
            Comply with legal obligations and improve the safety, performance
            and usability of Bechedaw.com.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "payments-and-card-data",
    title: "Payments and card data",
    content: (
      <>
        <p>
          Payments are handled by{" "}
          <strong className={STRONG_CLASS}>Stripe</strong>. When you enter
          payment details, they go directly to Stripe and are processed under
          Stripe&apos;s own security standards.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            We do not collect, see or store your full card number, CVC or card
            PIN.
          </li>
          <li>
            We receive limited transaction information from Stripe, such as
            whether a payment succeeded, the amount, the currency, the last four
            digits of a card and a payment reference.
          </li>
          <li>
            Stripe may use and share data as described in its own privacy
            policy. Please review it before paying.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "sharing-with-sellers",
    title: "Sharing with sellers and delivery",
    content: (
      <>
        <p>
          When you place an order, we share the details a seller needs to
          fulfil and deliver it.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            Sellers receive the buyer&apos;s name, delivery address, phone
            number and order details. They may only use this information to
            pack, deliver and support that order.
          </li>
          <li>
            We may share limited information with service providers that help
            us operate Bechedaw.com, such as Stripe for payments, hosting
            providers, email delivery and analytics partners.
          </li>
          <li>
            We may disclose information to authorities or regulators when
            required by law, or to protect the rights, safety and property of
            our users and Bechedaw.com.
          </li>
          <li>
            If Bechedaw.com is merged or acquired, information may be
            transferred as part of that transaction under equivalent
            safeguards.
          </li>
          <li>We do not sell your personal information.</li>
        </ul>
      </>
    ),
  },
  {
    id: "cookies-and-sessions",
    title: "Cookies and sessions",
    content: (
      <>
        <p>
          Bechedaw.com uses cookies and similar technologies to keep you signed
          in and remember your preferences.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            <strong className={STRONG_CLASS}>
              Essential cookies and sessions
            </strong>{" "}
            keep you logged in, secure your account and maintain your cart and
            order flow. Without them, the marketplace cannot work properly.
          </li>
          <li>
            <strong className={STRONG_CLASS}>Preference cookies</strong>{" "}
            remember choices such as your search filters or display settings.
          </li>
          <li>
            <strong className={STRONG_CLASS}>Analytics cookies</strong> help us
            understand how the site is used so we can improve it.
          </li>
          <li>
            You can block or delete cookies in your browser settings. Blocking
            essential cookies may stop you from logging in or completing an
            order.
          </li>
          <li>
            We keep your session active until you log out or it expires; always
            log out on shared devices.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "data-security",
    title: "Data security",
    content: (
      <>
        <p>
          We use reasonable technical, administrative and organisational
          safeguards to protect your information, including encrypted
          connections, access controls and secure password storage.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            Only authorised team members and service providers can access
            personal data when they need it to do their job.
          </li>
          <li>
            We keep information only for as long as needed for the purposes
            described here, or as required by law.
          </li>
          <li>
            No method of transmission or storage is completely secure. If you
            believe your account or data has been compromised, contact us
            immediately.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    content: (
      <>
        <p>
          You have control over the personal information we hold about you.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            <strong className={STRONG_CLASS}>Access and copy</strong> — ask for
            a copy of the personal data we hold about you.
          </li>
          <li>
            <strong className={STRONG_CLASS}>Correct</strong> — update your
            profile details or ask us to fix inaccurate information.
          </li>
          <li>
            <strong className={STRONG_CLASS}>Delete or close</strong> — ask us
            to delete your account and personal data, subject to legal and
            order-record requirements.
          </li>
          <li>
            <strong className={STRONG_CLASS}>Manage marketing</strong> — opt
            out of promotional messages at any time while still receiving
            essential order and account messages.
          </li>
          <li>
            <strong className={STRONG_CLASS}>Object or restrict</strong> — ask
            us to limit or stop certain uses of your information.
          </li>
        </ul>
        <p>
          To exercise these rights, email us or use our{" "}
          <Link href="/contact" className={LINK_CLASS}>
            contact page
          </Link>
          . We may need to verify your identity first, and we will reply within
          a reasonable time. Some records, such as completed transactions, may
          be kept where the law requires it.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    content: (
      <>
        <p>
          If you have a question, concern or request about this Privacy Policy
          or your personal data, please reach out:
        </p>
        <ul className={LIST_CLASS}>
          <li>
            <strong className={STRONG_CLASS}>Email</strong> —{" "}
            <a
              href="mailto:support@bechedaw.com"
              className="font-medium text-brand-700 hover:underline"
            >
              support@bechedaw.com
            </a>
          </li>
          <li>
            <strong className={STRONG_CLASS}>Contact form</strong> —{" "}
            <Link href="/contact" className={LINK_CLASS}>
              bechedaw.com/contact
            </Link>
          </li>
          <li>
            <strong className={STRONG_CLASS}>Post</strong> — Bechedaw.com,
            Dhanmondi 27, Dhaka 1209, Bangladesh
          </li>
        </ul>
        <p>
          We will do our best to resolve your concern promptly and fairly.
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      eyebrow="Legal · Privacy"
      title="Privacy Policy"
      description="How Bechedaw.com collects, uses, shares and protects your personal information when you buy, sell or browse on our community marketplace."
      updated={LAST_UPDATED}
      icon={ShieldCheck}
      intro={
        <>
          <p>
            This Privacy Policy explains how Bechedaw.com collects, uses,
            shares and protects your personal information when you buy, sell or
            browse on our community marketplace in Bangladesh.
          </p>
          <p>
            By using Bechedaw.com you agree to the practices described here and
            in our{" "}
            <Link href="/terms" className={LINK_CLASS}>
              Terms &amp; Conditions
            </Link>
            .
          </p>
        </>
      }
      sections={SECTIONS}
      contactNote={
        <>
          <p className="text-sm font-semibold text-ink">
            Need to update or delete your data?
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            Email{" "}
            <a
              href="mailto:support@bechedaw.com"
              className="font-medium text-brand-700 hover:underline"
            >
              support@bechedaw.com
            </a>{" "}
            and we&apos;ll help you with your request.
          </p>
        </>
      }
    />
  );
}

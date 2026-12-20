import type { Metadata } from "next";
import { FileText } from "lucide-react";
import Link from "next/link";
import LegalDocument, {
  type LegalSection,
} from "@/components/legal/LegalDocument";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and conditions for buying and selling on Bechedaw.com, a community marketplace in Bangladesh.",
};

const LAST_UPDATED = "20 December 2026";

const LIST_CLASS = "list-disc space-y-2 pl-5 marker:text-brand-300";
const STRONG_CLASS = "font-semibold text-ink";
const LINK_CLASS =
  "font-semibold text-brand-700 underline-offset-2 hover:underline";

const SECTIONS: LegalSection[] = [
  {
    id: "accounts-and-roles",
    title: "Accounts and roles",
    content: (
      <>
        <p>
          Bechedaw.com accounts are personal and may be used as a{" "}
          <strong className={STRONG_CLASS}>buyer</strong>, a{" "}
          <strong className={STRONG_CLASS}>seller</strong> or a platform{" "}
          <strong className={STRONG_CLASS}>admin</strong>. You must provide
          accurate, current information when registering and keep it up to
          date.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            You are responsible for keeping your login details secure and for
            all activity that happens under your account.
          </li>
          <li>
            Do not share, sell or transfer your account, or impersonate another
            person or business.
          </li>
          <li>
            Buyers can browse listings, place orders, track purchases, manage
            their wishlist and leave reviews.
          </li>
          <li>
            Sellers must complete an application and be approved before they
            can publish listings or receive payouts.
          </li>
          <li>
            Admins moderate the marketplace, review seller applications and
            enforce these terms.
          </li>
          <li>
            Tell us straight away through our{" "}
            <Link href="/contact" className={LINK_CLASS}>
              contact page
            </Link>{" "}
            if you believe your account has been accessed without permission.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "seller-verification",
    title: "Seller verification and listing approval",
    content: (
      <>
        <p>
          Every seller must apply before listing items. We may ask for your
          business name, a short description of what you sell, a national ID or
          other verification document, and contact details.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            Submitting an application does not guarantee approval. We review
            every application and may request more information.
          </li>
          <li>
            Listings are checked before they go live and may be edited, paused,
            rejected or removed at any time.
          </li>
          <li>
            You must describe items honestly, use photos you have the right to
            use, state the correct price in Bangladeshi Taka (BDT), and keep
            availability up to date.
          </li>
          <li>
            Approval can be paused or withdrawn if your details change, if a
            listing breaks these terms, or if we need to protect buyers.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "prohibited-items",
    title: "Prohibited items",
    content: (
      <>
        <p>
          You may only list genuine, legal pre-loved or new goods that you own
          and are allowed to sell in Bangladesh. The following are not allowed:
        </p>
        <ul className={LIST_CLASS}>
          <li>
            Illegal, stolen, counterfeit or recalled items, or goods that
            infringe someone else&apos;s rights.
          </li>
          <li>
            Weapons, ammunition, explosives, drugs, prescription medicines,
            alcohol, tobacco and other age-restricted or regulated products.
          </li>
          <li>
            Live animals, wildlife products, human parts or tissue, and
            anything made from protected species.
          </li>
          <li>
            Hazardous or flammable materials, industrial chemicals and unsafe
            electrical or gas appliances.
          </li>
          <li>
            Pornographic or sexually explicit content, hate material, or items
            that promote violence.
          </li>
          <li>
            Personal data, hacked accounts, stolen credentials, financial
            instruments, unofficially sold tickets and services.
          </li>
        </ul>
        <p>
          We may remove prohibited listings, cancel related orders, suspend
          accounts and report serious matters to the relevant authorities.
        </p>
      </>
    ),
  },
  {
    id: "payments",
    title: "Payments handled by Stripe",
    content: (
      <>
        <p>
          Payments for orders on Bechedaw.com are processed securely by{" "}
          <strong className={STRONG_CLASS}>Stripe</strong>. Bechedaw.com does
          not receive or store your full card number, CVC or online banking
          credentials.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            Prices are shown in Bangladeshi Taka (BDT) unless stated otherwise.
            Sellers are responsible for any taxes that apply to their sales.
          </li>
          <li>
            When you pay, you also agree to Stripe&apos;s terms and privacy
            policy for the processing of your payment.
          </li>
          <li>
            Seller payouts are released after the order is completed and any
            verification or hold period has passed.
          </li>
          <li>
            We may pause or hold a payment if an order is disputed, if fraud is
            suspected or if required by law.
          </li>
          <li>
            Card chargebacks and payment disputes are handled through Stripe
            and the relevant bank or card network.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "orders-and-refunds",
    title: "Orders and refunds",
    content: (
      <>
        <p>
          When you buy an item, you enter into a sale contract directly with
          the seller. Bechedaw.com provides the marketplace and order tools, but
          is not the seller of the item.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            Buyers should read the listing, photos and seller description
            carefully before paying.
          </li>
          <li>
            Sellers must pack items safely and dispatch them to the delivery
            details provided within a reasonable time.
          </li>
          <li>
            If an item is not as described, arrives damaged or does not arrive
            at all, contact the seller and our support team through our{" "}
            <Link href="/contact" className={LINK_CLASS}>
              contact page
            </Link>{" "}
            as soon as possible, and within 48 hours of delivery or the
            expected delivery date.
          </li>
          <li>
            Approved refunds are sent back to the original payment method
            through Stripe. How long it takes to appear depends on your bank or
            card issuer.
          </li>
          <li>
            Sellers may cancel or decline an order if the item is unavailable;
            the buyer will be refunded.
          </li>
          <li>
            We may help mediate order problems, but we do not guarantee that
            every dispute will end in a refund.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "reviews",
    title: "Reviews",
    content: (
      <>
        <p>
          Reviews help our community shop with confidence. Reviews must be
          honest and based on a real transaction.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            Do not post fake reviews, review your own listings, or offer
            incentives for positive reviews.
          </li>
          <li>
            Keep reviews respectful. No threats, hate speech, spam, personal
            information or abusive language.
          </li>
          <li>
            Sellers must not pressure buyers to change or remove a review.
          </li>
          <li>
            We may hide or remove reviews that break these terms, and repeated
            abuse can lead to account action.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "account-suspension",
    title: "Account suspension",
    content: (
      <>
        <p>
          We may warn, restrict, suspend or permanently ban an account when we
          believe these terms have been broken, when there is fraud or a risk
          to other users, or when required by law.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            Suspended accounts lose access to dashboards, ordering and selling
            tools while the suspension is active.
          </li>
          <li>
            We may also remove listings, cancel orders and withhold payouts
            connected to an investigation.
          </li>
          <li>
            You can appeal a suspension by contacting our{" "}
            <Link href="/contact" className={LINK_CLASS}>
              support team
            </Link>
            . We will review the decision in good faith.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "liability",
    title: "Liability",
    content: (
      <>
        <p>
          Bechedaw.com is provided on an &quot;as is&quot; and &quot;as
          available&quot; basis. We work to keep listings accurate and the
          platform available, but we do not control and cannot guarantee the
          quality, safety, legality or truthfulness of items listed by sellers.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            You use the marketplace at your own risk and are responsible for
            your own buying and selling decisions.
          </li>
          <li>
            To the fullest extent permitted by law, Bechedaw.com is not liable
            for indirect, incidental or consequential losses, or for losses
            arising from a dispute between a buyer and a seller.
          </li>
          <li>
            Nothing in these terms limits or excludes any liability that cannot
            be limited or excluded under the laws of Bangladesh.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "changes-to-terms",
    title: "Changes to these terms",
    content: (
      <>
        <p>
          We may update these terms as Bechedaw.com grows or as the law
          changes. We will post the new version on this page and update the
          &quot;Last updated&quot; date shown above.
        </p>
        <ul className={LIST_CLASS}>
          <li>
            For important changes, we may also notify you by email or with a
            notice on the platform before they take effect.
          </li>
          <li>
            If you keep using Bechedaw.com after updated terms take effect, you
            accept the changes.
          </li>
          <li>
            If you do not agree to the updated terms, you should stop using the
            platform and close your account.
          </li>
        </ul>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      eyebrow="Legal · Terms of use"
      title="Terms & Conditions"
      description="The rules that keep Bechedaw.com a safe, friendly and trustworthy place to buy and sell pre-loved goods across Bangladesh."
      updated={LAST_UPDATED}
      icon={FileText}
      intro={
        <>
          <p>
            Welcome to Bechedaw.com. These Terms &amp; Conditions govern your
            access to and use of our community buy-and-sell marketplace in
            Bangladesh, including our website, dashboards, listings and order
            tools.
          </p>
          <p>
            By creating an account or using Bechedaw.com, you agree to these
            terms and to our{" "}
            <Link href="/privacy" className={LINK_CLASS}>
              Privacy Policy
            </Link>
            . If you do not agree, please do not use the platform.
          </p>
        </>
      }
      sections={SECTIONS}
      contactNote={
        <>
          <p className="text-sm font-semibold text-ink">
            Questions about these terms?
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            Email{" "}
            <a
              href="mailto:support@bechedaw.com"
              className="font-medium text-brand-700 hover:underline"
            >
              support@bechedaw.com
            </a>{" "}
            or send us a message through the contact page.
          </p>
        </>
      }
    />
  );
}

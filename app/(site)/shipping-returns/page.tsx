import type { Metadata } from "next";
import Link from "next/link";
import ButtonSecondary from "@/components/button-secondary";
import { CONTACT_EMAIL } from "@/lib/site";

/**
 * app/(site)/shipping-returns/page.tsx — static policy page, linked from the footer, the product
 * page's Shipping & Returns section and the thank-you page. The policy is the owner's, confirmed
 * 2026-12-23, and kept consistent with the Etsy shop (made to order, 5–7 day processing, no
 * returns, exchanges within 14 days). The free-shipping threshold lives in `lib/cart.ts`
 * (`FREE_SHIPPING_OVER_CENTS`); if either changes, change the copy here and in
 * `components/product-picker-shell.tsx` to match.
 */
export const metadata: Metadata = {
  title: "Shipping & Returns — Weathered Thread",
  description:
    "How Weathered Thread orders ship, what shipping costs, and how size exchanges work. Every piece is made to order.",
};

const sectionClass = "mx-auto w-full max-w-xl px-gutter-mobile md:px-gutter-desktop";
const bodyClass = "flex flex-col gap-4 font-body text-body";
const headingClass = "mb-4 font-display text-headline";

export default function ShippingReturnsPage() {
  return (
    <main className="flex flex-col gap-story-gap pb-story-gap">
      <section className={`${sectionClass} pt-8 text-center`}>
        <p className="mb-4 font-mono text-eyebrow-mono uppercase text-deep-harbor">
          Made to Remember. Stitched in.
        </p>
        <h1 className="mb-6 font-display text-display-lg-mobile md:text-display-lg">
          Shipping &amp; Returns
        </h1>
        <p className="font-body text-body">
          Every piece is made to order and embroidered just for you. Here is how that works.
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Processing and shipping</h2>
        <div className={bodyClass}>
          <p>
            Orders ship within 5–7 business days, since each piece is embroidered after you order.
            During busy times and holidays, processing may take a little longer.
          </p>
          <p>
            Once your order ships, most packages arrive about 5–7 days later. Every order ships with
            tracking, and we&apos;ll send you the tracking details.
          </p>
          <p>
            Shipping is a flat $5.99 per order, however many pieces it holds, and it&apos;s free on
            orders over $100.
          </p>
          <p>We only ship within the US right now.</p>
          <p>If a package is lost or arrives damaged, we&apos;ll reship it.</p>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Returns and exchanges</h2>
        <div className={bodyClass}>
          <p>
            Because each piece is made to order, we don&apos;t accept returns. If the size
            isn&apos;t right, we&apos;ll exchange it for a different size within 14 days of
            delivery, as long as the piece is unworn and unwashed.
          </p>
          <p>
            Please email us at{" "}
            <a className="underline underline-offset-2" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>{" "}
            before sending anything back. Return shipping for a size exchange is on you.
          </p>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>If something is wrong on our end</h2>
        <div className={bodyClass}>
          <p>
            If your piece arrives with a defect, is damaged, or isn&apos;t what you ordered, email
            us a photo within 14 days of delivery and we&apos;ll make it right. In that case we
            cover the shipping.
          </p>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Changes and cancellations</h2>
        <div className={bodyClass}>
          <p>
            Need to change or cancel an order? Email us right away and we&apos;ll do our best to
            accommodate it, though we can&apos;t guarantee it.
          </p>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Custom requests, gifts and wholesale</h2>
        <div className={bodyClass}>
          <p>
            Don&apos;t see what you want? Send a message.{" "}
            <Link href="/custom-embroidery" className="underline underline-offset-2">
              Custom embroidery
            </Link>
            , gift orders and wholesale inquiries all start with an email to{" "}
            <a className="underline underline-offset-2" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            . We aim to reply within 24 hours.
          </p>
        </div>
      </section>

      <section className={`${sectionClass} text-center`}>
        <ButtonSecondary href="/shop">Keep browsing</ButtonSecondary>
      </section>
    </main>
  );
}

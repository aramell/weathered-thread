import type { Metadata } from "next";
import Link from "next/link";
import ClearBag from "@/components/clear-bag";
import ButtonSecondary from "@/components/button-secondary";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Thank you — Weathered Thread",
  robots: { index: false },
};

/**
 * Where Square sends the visitor after paying. It is a courtesy page, not proof of payment:
 * anyone can open this url, so it claims nothing about an order and the owner's record is
 * the Square Dashboard (the order webhook is built but not enabled). It only empties the bag.
 */
export default function ThankYouPage() {
  return (
    <main className="flex flex-col gap-story-gap">
      <ClearBag />
      <section className="mx-auto w-full max-w-md bg-sailcloth px-gutter-mobile py-story-gap text-center md:px-gutter-desktop">
        <h1 className="mb-4 font-display text-headline">Thank you.</h1>
        <p className="mb-6 font-body text-body">
          Square will email your receipt. Each piece is made to order, so we&apos;ll begin stitching yours soon.
        </p>
        <h2 className="mb-2 font-mono text-label-mono uppercase text-olive">What happens next</h2>
        <ul className="mb-6 flex flex-col gap-2 text-left font-body text-body-sm">
          <li>Your piece ships within 5–7 business days, a little longer during busy times and holidays.</li>
          <li>We&apos;ll send tracking details once it ships. Most packages arrive about 5–7 days later.</li>
          <li>
            Need to change something, or have a question? Email{" "}
            <a className="underline underline-offset-2" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>{" "}
            right away. We aim to reply within 24 hours.
          </li>
        </ul>
        <p className="mb-6 font-body text-body-sm">
          <Link href="/shipping-returns" className="underline underline-offset-2">
            Shipping &amp; returns policy
          </Link>
        </p>
        <ButtonSecondary href="/shop">Keep browsing</ButtonSecondary>
      </section>
    </main>
  );
}

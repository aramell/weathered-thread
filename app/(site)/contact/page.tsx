import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, socialLinks } from "@/lib/site";

/** app/(site)/contact/page.tsx — how to reach us: one address, no form. */
export const metadata: Metadata = {
  title: "Contact — Weathered Thread",
  description: "Questions about an order, a custom embroidery idea, or just want to say hello? Email Weathered Thread.",
};

const sectionClass = "mx-auto w-full max-w-xl px-gutter-mobile md:px-gutter-desktop";
const headingClass = "mb-4 font-display text-headline";
const linkClass = "underline underline-offset-2";

export default function ContactPage() {
  return (
    <main className="flex flex-col gap-story-gap pb-story-gap">
      <section className={`${sectionClass} pt-8 text-center`}>
        <h1 className="mb-6 font-display text-display-lg-mobile md:text-display-lg">Contact</h1>
        <p className="mb-4 font-body text-body">
          Have a question, or an idea for a piece? Send us an email.
        </p>
        <p className="mb-4 font-display text-headline">
          <a className={linkClass} href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </p>
        <p className="font-body text-body">We aim to reply within 24 hours.</p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Custom embroidery</h2>
        <p className="font-body text-body">
          Tell us about your idea: the place, date, name or memory behind it, and the garment you
          have in mind. If you&apos;re starting from one of our designs, let us know which one.{" "}
          <Link href="/custom-embroidery" className={linkClass}>
            How custom embroidery works
          </Link>
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Your order</h2>
        <p className="font-body text-body">
          Need to change an order, or did something arrive wrong? Email us with the name on the
          order, and a photo if something isn&apos;t right.{" "}
          <Link href="/shipping-returns" className={linkClass}>
            Shipping &amp; returns policy
          </Link>
        </p>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Find us elsewhere</h2>
        <ul className="flex flex-wrap gap-x-6 font-body text-body">
          {socialLinks.map(({ label, href }) => (
            <li key={href}>
              <a href={href} className={`${linkClass} inline-flex min-h-11 items-center`}>
                Weathered Thread on {label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ButtonPrimary from "@/components/button-primary";
import { CONTACT_EMAIL } from "@/lib/site";

/**
 * app/(site)/custom-embroidery/page.tsx — the two kinds of custom work. The two section texts are
 * the owner's (Dec 2026); do not reword them. No prices or turnaround here: none are confirmed,
 * and each piece is quoted by email. The bag has no field for a custom detail, so both kinds
 * start with a message.
 */
export const metadata: Metadata = {
  title: "Custom Embroidery — Weathered Thread",
  description:
    "Personalize an existing Weathered Thread design, or work with us on an original one inspired by a place, a memory, or something meaningful to you.",
};

const sectionClass = "mx-auto w-full max-w-xl px-gutter-mobile md:px-gutter-desktop";
const headingClass = "mb-4 font-display text-headline";
const bodyClass = "flex flex-col gap-4 font-body text-body";
const linkClass = "underline underline-offset-2";

export default function CustomEmbroideryPage() {
  return (
    <main className="flex flex-col gap-story-gap pb-story-gap">
      <section className={`${sectionClass} pt-8 text-center`}>
        <h1 className="mb-6 font-display text-display-lg-mobile md:text-display-lg">Custom Embroidery</h1>
        <p className="mb-8 font-body text-body">
          There are two ways to work with us on a custom piece. Both start with a message.
        </p>
        {/* The owner's own photo, copied from the Pickleball listing so a listing change cannot remove it. */}
        <figure>
          <Image
            src="/images/custom/embroidery-closeup.jpg"
            alt="Two pickleball paddles, a ball and the words Sea Isle City embroidered on a washed blue crewneck."
            width={1600}
            height={1600}
            priority
            sizes="(max-width: 576px) 100vw, 576px"
            className="h-auto w-full rounded"
          />
          <figcaption className="mt-3 font-mono text-caption-mono text-muted">
            One of our designs, Pickleball
          </figcaption>
        </figure>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Make an existing design your own</h2>
        <div className={bodyClass}>
          <p>
            Personalize an existing Weathered Thread design with a location, date, name, or other
            meaningful detail.
          </p>
          <p>
            <Link href="/shop" className={linkClass}>
              Browse our designs
            </Link>
            , then tell us which one you like and what you&apos;d like to add.
          </p>
        </div>
      </section>

      <section className={sectionClass}>
        <h2 className={headingClass}>Create something new</h2>
        <div className={bodyClass}>
          <p>
            Have an idea inspired by a favorite place, a special memory, or something meaningful to
            you? We can work together to develop an original embroidery design.
          </p>
        </div>
      </section>

      <section className={`${sectionClass} text-center`}>
        <h2 className={headingClass}>Before you order</h2>
        <p className="mb-6 font-body text-body">
          Please contact us before ordering anything custom, so we can talk through your idea, how
          complex the design is, garment options, and pricing.
        </p>
        <ButtonPrimary href="/contact">Contact Us</ButtonPrimary>
        <p className="mt-4 font-body text-body-sm">
          Or email{" "}
          <a className={linkClass} href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </p>
      </section>
    </main>
  );
}

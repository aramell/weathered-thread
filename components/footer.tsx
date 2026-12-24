import Image from "next/image";
import Link from "next/link";
import { CONTACT_EMAIL, socialLinks } from "@/lib/site";

const linkClass = "inline-flex min-h-11 items-center underline-offset-4 hover:underline";

/**
 * footer — Server Component, rendered once from `app/(site)/layout.tsx` after `{children}`.
 * A light band holds the approved logo (navy on transparent, so it cannot sit on the dark one),
 * contact address, policies and social links; the Deep Harbor band closes the page with the
 * copyright and the brand sign-off.
 */
export default function Footer() {
  return (
    <footer>
      <div className="flex flex-col gap-4 border-t border-line bg-sailcloth px-gutter-mobile py-6 text-weathered-ink md:px-gutter-desktop lg:flex-row lg:items-center lg:justify-between">
        <Link href="/" className="inline-flex min-h-11 items-center self-start lg:self-auto">
          <Image
            src="/images/brand/WT_Logo_Lockup.png"
            alt="Weathered Thread"
            width={2048}
            height={682}
            className="h-14 w-auto"
          />
        </Link>
        <ul className="flex flex-col font-mono text-caption-mono sm:flex-row sm:flex-wrap sm:gap-x-6">
          <li>
            <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>
              {CONTACT_EMAIL}
            </a>
          </li>
          <li>
            <Link href="/contact" className={linkClass}>
              Contact
            </Link>
          </li>
          <li>
            <Link href="/shipping-returns" className={linkClass}>
              Shipping &amp; Returns
            </Link>
          </li>
          {socialLinks.map(({ label, href }) => (
            <li key={href}>
              <a href={href} className={linkClass}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-3 bg-deep-harbor px-gutter-mobile py-6 text-sailcloth md:flex-row md:items-center md:justify-between md:px-gutter-desktop">
        <p className="font-mono text-caption-mono uppercase text-sailcloth/75">© Weathered Thread</p>
        <p className="font-mono text-eyebrow-mono uppercase">Made to Remember. Stitched in.</p>
      </div>
    </footer>
  );
}

import Image from "next/image";
import Link from "next/link";
import BagLink from "@/components/bag-link";
import MobileMenu from "@/components/mobile-menu";

const navLinks = [
  { href: "/shop", label: "Shop" },
  { href: "/collections", label: "Collections" },
  { href: "/custom-embroidery", label: "Custom Embroidery" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

/**
 * nav-header — Server Component: approved logo, the primary label-mono text
 * links (Wet Ink; inside `MobileMenu` below `lg`), a search icon (aria-label
 * only, no href yet — Story 3.5 wires it up) and the bag link with its item
 * count. `BagLink` and `MobileMenu` are the client islands here. No 'use client' on this file;
 * rendered as children of <NavScrollShell>, which owns all scroll-tracking state.
 */
export default function NavHeader() {
  return (
    <div className="relative flex items-center justify-between gap-4 px-gutter-mobile py-3 md:px-gutter-desktop">
      {/* Approved artwork, used unaltered: the full lockup where there is room, the WT mark on
          phones (the lockup's name would be too small to read). Both are navy on transparent,
          so they only ever sit on the light header. */}
      <Link href="/" className="inline-flex min-h-11 items-center">
        <Image
          src="/images/brand/WT_Mark.png"
          alt="Weathered Thread"
          width={1774}
          height={887}
          priority
          className="h-10 w-auto md:hidden"
        />
        <Image
          src="/images/brand/WT_Logo_Lockup.png"
          alt="Weathered Thread"
          width={2048}
          height={682}
          priority
          className="hidden h-14 w-auto md:block"
        />
      </Link>

      <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 font-mono text-label-mono uppercase text-weathered-ink"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-1">
        <span
          role="img"
          aria-label="Search"
          className="flex h-11 w-11 items-center justify-center text-weathered-ink"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>

        <BagLink />
        <MobileMenu links={navLinks} />
      </div>
    </div>
  );
}

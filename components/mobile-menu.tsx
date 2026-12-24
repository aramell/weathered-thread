"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type MobileMenuProps = {
  links: readonly { href: string; label: string }[];
};

/**
 * mobile-menu — the primary links below `lg`, where five of them do not fit beside the logo.
 * A native `<details>`, so it opens without JavaScript; the client code only closes it again:
 * after a link is followed (the header outlives the page), on Escape, or when a tap or the
 * keyboard focus lands elsewhere.
 */
export default function MobileMenu({ links }: MobileMenuProps) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const closeFromOutside = (event: Event) => {
      const menu = ref.current;
      if (menu?.open && !menu.contains(event.target as Node)) menu.open = false;
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      const menu = ref.current;
      if (event.key !== "Escape" || !menu?.open) return;
      if (menu.contains(document.activeElement)) menu.querySelector("summary")?.focus();
      menu.open = false;
    };
    document.addEventListener("pointerdown", closeFromOutside);
    document.addEventListener("focusin", closeFromOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeFromOutside);
      document.removeEventListener("focusin", closeFromOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    // Keyed by page, so the browser's Back button also lands on a closed menu.
    <details key={pathname} ref={ref} className="group lg:hidden">
      <summary className="flex min-h-11 list-none items-center px-2 font-mono text-label-mono uppercase text-weathered-ink [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Menu</span>
        <span className="hidden group-open:inline">Close</span>
      </summary>
      <nav
        aria-label="Primary"
        className="absolute inset-x-0 top-full z-20 border-y border-line bg-sailcloth px-gutter-mobile py-2 md:px-gutter-desktop"
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => {
              if (ref.current) ref.current.open = false;
            }}
            className="flex min-h-11 items-center font-mono text-label-mono uppercase text-weathered-ink"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </details>
  );
}

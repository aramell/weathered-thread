/**
 * site — the public address of the live site, for everything a search engine or social app reads:
 * canonical links, the sitemap, structured data. `weatheredthread.com` redirects to `www`, so
 * `www` is the one canonical host. (Square's return address is separate: `lib/checkout.ts`.)
 */
export const SITE_ORIGIN = "https://www.weatheredthread.com";

/** A site path ("/shop") as a full url ("https://www.weatheredthread.com/shop"). */
export const absoluteUrl = (path: string): string => new URL(path, SITE_ORIGIN).href;

/** The public contact address, shown on Contact, in the footer and wherever we ask people to write. */
export const CONTACT_EMAIL = "hello@weatheredthread.com";

/**
 * Accounts linked in the footer and on Contact. Never guess an address: Instagram and Facebook wait
 * for the owner's. The Etsy one was checked against Etsy's API as the shop that owns our synced
 * listings (Dec 2026).
 */
export const socialLinks: readonly { label: string; href: string }[] = [
  { label: "Etsy", href: "https://www.etsy.com/shop/WeatheredThread" },
];

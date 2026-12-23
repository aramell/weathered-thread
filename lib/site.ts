/**
 * site — the public address of the live site, for everything a search engine or social app reads:
 * canonical links, the sitemap, structured data. `weatheredthread.com` redirects to `www`, so
 * `www` is the one canonical host. (Square's return address is separate: `lib/checkout.ts`.)
 */
export const SITE_ORIGIN = "https://www.weatheredthread.com";

/** A site path ("/shop") as a full url ("https://www.weatheredthread.com/shop"). */
export const absoluteUrl = (path: string): string => new URL(path, SITE_ORIGIN).href;

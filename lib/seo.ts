/**
 * seo — what search engines and shopping apps read about a design: its sitemap entries and the
 * schema.org `Product` markup on its page. Pure and url-free like `lib/shop-types.ts`: it takes
 * the `Motif` and `Shop` shapes, never a catalog entry, so no Etsy url can leak into a page.
 */
import { collections } from "./collections";
import type { Motif } from "./motif-types";
import type { Shop } from "./shop-types";
import { absoluteUrl } from "./site";

export const BRAND_NAME = "Weathered Thread";

/** Path of a design's page, which is also its canonical url. */
export const motifPath = (motif: Pick<Motif, "collection" | "slug">): string => `/collections/${motif.collection}/${motif.slug}`;

/** Every public page worth indexing. The bag, checkout and API are left out on purpose, and so are `/shop/[type]` pages, which only redirect. */
export function sitemapPaths(motifs: readonly Pick<Motif, "collection" | "slug">[]): string[] {
  const withDesigns = collections.filter((collection) => motifs.some((motif) => motif.collection === collection.slug));
  return [
    "/",
    "/shop",
    "/collections",
    ...withDesigns.map((collection) => `/collections/${collection.slug}`),
    ...motifs.map(motifPath),
    "/custom-embroidery",
    "/about",
    "/contact",
    "/shipping-returns",
  ];
}

const dollars = (cents: number): string => (cents / 100).toFixed(2);

/**
 * schema.org `Product` for a design's page, with a price range over every garment, color and
 * size on offer. Null when there is nothing honest to say yet (no photo, or nothing to buy),
 * since Google needs both. Every combination can be ordered, so availability is always in stock
 * (see `buildShop`).
 */
export function productJsonLd(motif: Motif, shop: Shop): Record<string, unknown> | null {
  const prices = shop.garmentTypes.flatMap((type) => type.colors.flatMap((color) => color.sizes.map((size) => size.priceCents)));
  if (motif.images.length === 0 || prices.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: motif.name,
    description: motif.story || motif.description || `${motif.name}, embroidered apparel from ${BRAND_NAME}.`,
    image: motif.images.map((image) => absoluteUrl(image.url)),
    url: absoluteUrl(motifPath(motif)),
    brand: { "@type": "Brand", name: BRAND_NAME },
    // Real Etsy reviews only. Individual `review` entries are left out: Google wants a named
    // author on each, and Etsy does not give buyer names, so the page shows the reviews and the
    // markup carries the rating they add up to.
    ...(motif.rating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: motif.rating.average,
            reviewCount: motif.rating.count,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: dollars(Math.min(...prices)),
      highPrice: dollars(Math.max(...prices)),
      offerCount: prices.length,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      url: absoluteUrl(motifPath(motif)),
    },
  };
}

/** The `<script>` body for JSON-LD: `<` is escaped so no field can close the tag early. */
export const jsonLdScript = (data: Record<string, unknown>): string => JSON.stringify(data).replace(/</g, "\\u003c");

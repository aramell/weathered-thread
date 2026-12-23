/**
 * motifs — the server-only read model behind the Collection pages and the Product Picker's
 * design list. Built from the catalog's authored content (names, stories and this site's own photos), and trimmed to the url-free
 * `Motif` shape so it can be passed to Client Components.
 */
import "server-only";

import type { CatalogEntry } from "@/content/catalog/types";
import { getListings } from "./catalog";
import { newestFirst } from "./etsy-reviews";
import { buildShop } from "./shop";
import type { Motif } from "./motif-types";

/**
 * The synced Etsy description with the lines that only make sense on Etsy removed: the variation
 * dropdown ("Choose from the listing options.") and Etsy messaging ("Send a message!"). Checkout
 * here is Square, so neither control exists. The synced file stays a faithful copy of Etsy.
 */
export function withoutEtsyWording(description: string): string {
  return description
    .split("\n")
    .filter((line) => !/^\W*Don['\u2019]t see what you want\? Send a message!?\s*$/i.test(line))
    .join("\n")
    .replace(/[^\S\n]*Choose from the listing options\.?/gi, "")
    .trim();
}

/** Newest first, like Etsy's "Most Recent" (ties fall back to slug so the order is stable). */
export function buildMotifs(listings: readonly CatalogEntry[]): Motif[] {
  return listings
    .filter((listing) => listing.state === "active")
    .sort((a, b) => b.createdTimestamp - a.createdTimestamp || a.slug.localeCompare(b.slug))
    .map((listing) => {
      const { slug, motifName, story, description, collection, photos } = listing;
      const allReviews = listing.reviews ?? [];
      // "From" price of what the shop actually sells, not Etsy's headline price, which also counts styles held back (youth).
      const shop = buildShop([listing]);
      const priceCents = shop.garmentTypes.length > 0 ? Math.min(...shop.garmentTypes.map((type) => type.priceCents)) : listing.priceCents;
      return {
        slug,
        name: motifName,
        priceCents,
        story,
        description: withoutEtsyWording(description ?? ""),
        collection,
        images: photos.map(({ src, width, height, alt }) => ({ url: src, width, height, alt })),
        rating:
          allReviews.length > 0
            ? { average: Math.round((allReviews.reduce((sum, review) => sum + review.rating, 0) / allReviews.length) * 10) / 10, count: allReviews.length }
            : null,
        reviews: allReviews.filter((review) => review.text !== "").sort(newestFirst),
      };
    });
}

/** From the synced files only: names, photos and stories, for static params and metadata. */
export const getMotifs = (): Motif[] => buildMotifs(getListings());

export const getMotif = (slug: string): Motif | undefined => getMotifs().find((motif) => motif.slug === slug);

export const getMotifsByCollection = (collection: string): Motif[] =>
  getMotifs().filter((motif) => motif.collection === collection);

/**
 * motif-types — the serializable, url-free shape of a motif (a design in the catalog, see
 * `lib/motifs.ts`). Safe to import from Client Components: names and slugs only, never an Etsy
 * `url` or listing id (NFR8).
 */
export type MotifImage = {
  /** Public Etsy CDN url (570px wide). Not the Etsy listing url. */
  url: string;
  width: number;
  height: number;
  alt: string;
};

/** One customer review, as synced from Etsy. Etsy gives no buyer name, so there is none. */
export type MotifReview = {
  /** 1 to 5 stars. */
  rating: number;
  /** The buyer's words; never empty here (a rating alone counts toward `rating` but is not shown). */
  text: string;
  /** Unix seconds. */
  createdTimestamp: number;
};

export type Motif = {
  /** The catalog slug, also the `/collections/[slug]/[motif]` route segment. */
  slug: string;
  name: string;
  /** Listing price in integer cents, as Etsy displays it. */
  priceCents: number;
  /** Story copy from `authored.ts`, shown above THE GARMENT. */
  story: string;
  /** Product details from the Etsy listing description, synced; paragraphs split on blank lines. Empty when Etsy has none. */
  description: string;
  /** Collection slug, e.g. "sea-isle". */
  collection: string;
  /** Listing photos in Etsy's rank order; empty when the listing has none. */
  images: MotifImage[];
  /** Average (one decimal) and count over every Etsy review of the design, with or without words; null when it has none. */
  rating: { average: number; count: number } | null;
  /** The reviews that have words, newest first. */
  reviews: MotifReview[];
};

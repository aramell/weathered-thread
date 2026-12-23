/**
 * etsy-reviews — parsing for the catalog sync's review fetch (`GET /listings/{id}/reviews`, public:
 * an API key is enough). Kept apart from `scripts/sync-etsy.ts` so it can be unit-tested; shares its
 * error type and field checks with `lib/etsy-inventory.ts`.
 *
 * Etsy gives a rating, the buyer's text and a date, plus a buyer id and an optional buyer photo.
 * Only the first three are kept: the id is personal data and the photo is the buyer's own, and
 * neither is needed to show a review.
 */
import { EtsyDataError, expectCount, expectRecord } from "./etsy-inventory";

export type SyncedReview = {
  /** 1 to 5 stars. */
  rating: number;
  /** The buyer's words, "\n" line breaks; empty when they left only a rating. */
  text: string;
  /** Unix seconds Etsy recorded the review. */
  createdTimestamp: number;
};

/** One page of a listing's reviews, plus Etsy's total for the listing (the sync pages until it has them all). */
export function parseReviews(body: unknown, what: string): { total: number; reviews: SyncedReview[] } {
  const page = expectRecord(body, what);
  if (!Array.isArray(page.results)) throw new EtsyDataError(`${what}: malformed response (expected results[])`);

  const reviews = page.results.map((raw): SyncedReview => {
    const review = expectRecord(raw, `${what} review`);
    const rating = expectCount(review.rating, `${what} rating`);
    if (rating < 1 || rating > 5) throw new EtsyDataError(`${what}: rating ${rating} is not between 1 and 5`);
    return {
      rating,
      text: typeof review.review === "string" ? review.review.replace(/\r\n?/g, "\n").trim() : "",
      createdTimestamp: expectCount(review.created_timestamp, `${what} created_timestamp`),
    };
  });
  return { total: expectCount(page.count, `${what} count`), reviews };
}

/** Newest first; equal times fall back to the text so the order, and the synced file, are stable. */
export const newestFirst = (a: SyncedReview, b: SyncedReview): number =>
  b.createdTimestamp - a.createdTimestamp || a.text.localeCompare(b.text) || b.rating - a.rating;

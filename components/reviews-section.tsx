import type { Motif } from "@/lib/motif-types";

/**
 * reviews-section — what buyers wrote about a design, from its Etsy reviews (synced, never typed
 * in by hand). Nothing renders until the design has a review. Etsy gives no buyer names, so each
 * review is credited to "Etsy buyer" and a month, nothing more.
 */
const MAX_SHOWN = 6;

const stars = (count: number) => "★".repeat(count) + "☆".repeat(5 - count);

const month = (seconds: number) =>
  new Date(seconds * 1000).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export default function ReviewsSection({ motif }: { motif: Pick<Motif, "name" | "rating" | "reviews"> }) {
  const { rating, reviews } = motif;
  if (!rating) return null;

  return (
    <section className="border-t border-line py-6" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="mb-2 font-mono text-eyebrow-mono uppercase text-deep-harbor">
        What customers say
      </h2>
      <p className="mb-4 font-body text-body-sm">
        <span aria-hidden="true" className="mr-2 text-deep-gold">
          {stars(Math.round(rating.average))}
        </span>
        <span className="sr-only">{`Rated ${rating.average} out of 5 stars. `}</span>
        {rating.average.toFixed(1)} · {rating.count} {rating.count === 1 ? "review" : "reviews"} on Etsy
      </p>
      <ul className="flex flex-col gap-5">
        {reviews.slice(0, MAX_SHOWN).map((review) => (
          <li key={`${review.createdTimestamp}-${review.text.slice(0, 24)}`}>
            <p className="font-body text-body-sm text-deep-gold" aria-hidden="true">
              {stars(review.rating)}
            </p>
            <blockquote className="whitespace-pre-line font-body text-body">{review.text}</blockquote>
            <p className="mt-1 font-mono text-caption-mono text-muted">
              <span className="sr-only">{`${review.rating} out of 5 stars. `}</span>
              Etsy buyer · {month(review.createdTimestamp)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { EtsyDataError } from "./etsy-inventory";
import { newestFirst, parseReviews } from "./etsy-reviews";

const WHAT = 'listing "x" (1) GET /listings/1/reviews';

describe("parseReviews", () => {
  it("keeps rating, text and date, and drops the buyer id and photo", () => {
    const { total, reviews } = parseReviews(
      {
        count: 3,
        results: [{ buyer_user_id: 7, rating: 5, review: "  Loved it.\r\nSoft.  ", image_url_fullxfull: "https://x", created_timestamp: 1700000000 }],
      },
      WHAT,
    );
    assert.equal(total, 3);
    assert.deepEqual(reviews, [{ rating: 5, text: "Loved it.\nSoft.", createdTimestamp: 1700000000 }]);
  });

  it("a rating without words has empty text", () => {
    const { reviews } = parseReviews({ count: 1, results: [{ rating: 4, review: null, created_timestamp: 1 }] }, WHAT);
    assert.deepEqual(reviews, [{ rating: 4, text: "", createdTimestamp: 1 }]);
  });

  it("rejects a malformed page and a rating outside 1 to 5", () => {
    assert.throws(() => parseReviews({ count: 0 }, WHAT), EtsyDataError);
    assert.throws(() => parseReviews({ count: 1, results: [{ rating: 0, created_timestamp: 1 }] }, WHAT), /not between 1 and 5/);
    assert.throws(() => parseReviews({ count: 1, results: [{ rating: 6, created_timestamp: 1 }] }, WHAT), /not between 1 and 5/);
    assert.throws(() => parseReviews({ results: [] }, WHAT), EtsyDataError);
  });
});

describe("newestFirst", () => {
  it("orders by date, newest first, and is stable for ties", () => {
    const a = { rating: 5, text: "a", createdTimestamp: 1 };
    const b = { rating: 5, text: "b", createdTimestamp: 2 };
    const c = { rating: 5, text: "c", createdTimestamp: 2 };
    assert.deepEqual([a, c, b].sort(newestFirst), [b, c, a]);
  });
});

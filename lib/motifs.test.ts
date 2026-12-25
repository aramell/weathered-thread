import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { AuthoredContent, CatalogEntry } from "@/content/catalog/types";
import { collections } from "./collections";
import { buildMotifs, withoutEtsyWording } from "./motifs";

const entry = (overrides: Partial<CatalogEntry> = {}): CatalogEntry =>
  ({
    slug: "sic-wave",
    listingId: 1,
    name: "Etsy title",
    description: "Embroidered on Comfort Colors.\n\nRuns true to size.",
    url: "https://www.etsy.com/listing/1/x",
    state: "active",
    priceCents: 3600,
    quantity: 1,
    createdTimestamp: 1,
    variations: [],
    images: [],
    motifName: "Sea Isle Wave",
    story: "A wave.",
    collection: "sea-isle",
    photos: [],
    ...overrides,
  }) as CatalogEntry;

describe("buildMotifs", () => {
  it("carries the synced Etsy description alongside the authored story", () => {
    const [motif] = buildMotifs([entry()]);
    assert.equal(motif.description, "Embroidered on Comfort Colors.\n\nRuns true to size.");
    assert.equal(motif.story, "A wave.");
  });

  it("shows the from-price of what the shop sells, not Etsy's headline price that counts held-back youth styles", () => {
    const variation = (productId: number, style: string, priceCents: number) => ({
      productId,
      options: { Style: style, "Primary color": "Ivory", Size: "S" },
      priceCents,
      quantity: 1,
    });
    const [motif] = buildMotifs([
      entry({ priceCents: 2800, variations: [variation(1, "Youth Tee", 2800), variation(2, "Heavyweight Tee", 3200)] }),
    ]);
    assert.equal(motif.priceCents, 3200);
  });

  it("has no rating and no reviews for a design Etsy has none for, or whose synced file predates reviews", () => {
    for (const reviews of [undefined, []]) {
      const [motif] = buildMotifs([entry({ reviews })]);
      assert.equal(motif.rating, null);
      assert.deepEqual(motif.reviews, []);
    }
  });

  it("rates over every review but lists only those with words, newest first", () => {
    const [motif] = buildMotifs([
      entry({
        reviews: [
          { rating: 5, text: "", createdTimestamp: 300 },
          { rating: 4, text: "Newer words.", createdTimestamp: 200 },
          { rating: 4, text: "Older words.", createdTimestamp: 100 },
        ],
      }),
    ]);
    assert.deepEqual(motif.rating, { average: 4.3, count: 3 });
    assert.deepEqual(motif.reviews.map((review) => review.text), ["Newer words.", "Older words."]);
  });

  it("falls back to an empty description for a listing synced before the field existed", () => {
    const [motif] = buildMotifs([entry({ description: undefined })]);
    assert.equal(motif.description, "");
  });

  it("drops Etsy-only wording from the description", () => {
    const [motif] = buildMotifs([
      entry({
        description:
          "THE DETAILS\n\n\u2022 Made to order\n\u2022 Don't see what you want? Send a message!  \n\nSelect your garment style. Choose from the listing options.\n\nMade to Remember.",
      }),
    ]);
    assert.equal(
      motif.description,
      "THE DETAILS\n\n\u2022 Made to order\n\nSelect your garment style.\n\nMade to Remember.",
    );
  });
});

describe("withoutEtsyWording", () => {
  it("handles a curly apostrophe and leaves unrelated text alone", () => {
    assert.equal(withoutEtsyWording("A\n\u2022 Don\u2019t see what you want? Send a message!\nB"), "A\nB");
    assert.equal(withoutEtsyWording("Choose your color."), "Choose your color.");
  });
});

describe("collection covers", () => {
  // Etsy state is ignored: the page falls back to the newest design when the cover is delisted.
  for (const { slug, coverDesign } of collections.filter((collection) => collection.coverDesign)) {
    it(`${slug} names a design in the collection as its cover`, async () => {
      const { authored } = (await import(`../content/catalog/${coverDesign}/authored`)) as { authored: AuthoredContent };
      assert.equal(authored.collection, slug);
      assert.ok(authored.photos.length > 0);
    });
  }
});

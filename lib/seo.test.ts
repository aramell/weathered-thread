import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Motif } from "./motif-types";
import { jsonLdScript, motifPath, productJsonLd, sitemapPaths } from "./seo";
import type { Shop } from "./shop-types";
import { absoluteUrl } from "./site";

const motif = (overrides: Partial<Motif> = {}): Motif => ({
  slug: "sic-wave",
  name: "Sea Isle Wave",
  priceCents: 3600,
  story: "A wave.",
  description: "Embroidered on Comfort Colors.",
  collection: "sea-isle",
  images: [{ url: "/images/designs/sic-wave/01.jpg", width: 1600, height: 1200, alt: "A tee" }],
  rating: null,
  reviews: [],
  ...overrides,
});

const shop: Shop = {
  garmentTypes: [
    {
      slug: "heavyweight-tee",
      name: "Heavyweight Tee",
      garmentBlurb: "",
      priceCents: 3600,
      colors: [
        { slug: "ivory", name: "Ivory", frontImage: null, swatchColor: "#fff", priceCents: 3600, sizes: [{ name: "S", priceCents: 3600 }, { name: "L", priceCents: 3800 }] },
      ],
    },
    {
      slug: "heavyweight-crewneck",
      name: "Heavyweight Crewneck",
      garmentBlurb: "",
      priceCents: 6200,
      colors: [
        { slug: "pepper", name: "Pepper", frontImage: null, swatchColor: "#000", priceCents: 6200, sizes: [{ name: "M", priceCents: 6200 }] },
      ],
    },
  ],
};

describe("absoluteUrl", () => {
  it("uses the www host", () => {
    assert.equal(absoluteUrl("/shop"), "https://www.weatheredthread.com/shop");
    assert.equal(absoluteUrl("/"), "https://www.weatheredthread.com/");
  });
});

describe("sitemapPaths", () => {
  it("lists pages and designs, and leaves out the bag, checkout and redirecting pages", () => {
    const paths = sitemapPaths([motif()]);
    assert.deepEqual(paths, ["/", "/shop", "/collections", "/collections/sea-isle", "/collections/sea-isle/sic-wave", "/custom-embroidery", "/about", "/contact", "/shipping-returns"]);
    assert.ok(!paths.some((path) => /bag|checkout|^\/shop\/./.test(path)));
  });

  it("skips a collection that has no designs", () => {
    assert.ok(!sitemapPaths([motif()]).includes("/collections/brand"));
  });
});

describe("productJsonLd", () => {
  it("describes the design with a price range over every size on offer", () => {
    const data = productJsonLd(motif(), shop);
    assert.ok(data);
    assert.equal(data["@type"], "Product");
    assert.equal(data.name, "Sea Isle Wave");
    assert.deepEqual(data.image, ["https://www.weatheredthread.com/images/designs/sic-wave/01.jpg"]);
    assert.equal(data.url, `https://www.weatheredthread.com${motifPath(motif())}`);
    assert.deepEqual(data.offers, {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: "36.00",
      highPrice: "62.00",
      offerCount: 3,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      url: "https://www.weatheredthread.com/collections/sea-isle/sic-wave",
    });
  });

  it("has no rating until the design has a review", () => {
    assert.ok(!("aggregateRating" in (productJsonLd(motif(), shop) ?? {})));
  });

  it("carries the rating the Etsy reviews add up to, but no individual reviews", () => {
    const data = productJsonLd(motif({ rating: { average: 4.7, count: 3 } }), shop);
    assert.deepEqual(data?.aggregateRating, {
      "@type": "AggregateRating",
      ratingValue: 4.7,
      reviewCount: 3,
      bestRating: 5,
      worstRating: 1,
    });
    assert.ok(!("review" in (data ?? {})), "Etsy gives no buyer names, so no per-review author");
  });

  it("says nothing without a photo or anything to buy", () => {
    assert.equal(productJsonLd(motif({ images: [] }), shop), null);
    assert.equal(productJsonLd(motif(), { garmentTypes: [] }), null);
  });

  it("falls back from the story to the description to a plain line", () => {
    assert.equal(productJsonLd(motif({ story: "" }), shop)?.description, "Embroidered on Comfort Colors.");
    assert.equal(productJsonLd(motif({ story: "", description: "" }), shop)?.description, "Sea Isle Wave, embroidered apparel from Weathered Thread.");
  });
});

describe("jsonLdScript", () => {
  it("cannot close the script tag early", () => {
    const text = jsonLdScript({ name: "</script><script>alert(1)</script>" });
    assert.ok(!text.includes("<"));
    assert.equal(JSON.parse(text).name, "</script><script>alert(1)</script>");
  });
});

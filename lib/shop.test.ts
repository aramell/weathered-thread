/**
 * Tests for lib/shop.ts's pure `buildShop` — the I/O matrix of the Shop-on-synced-catalog
 * spec. Run via `npm run test:catalog` (needs `--conditions react-server` for `server-only`).
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { CatalogEntry } from "@/content/catalog/types";

import { buildMotifShops, buildShop, STYLES_NOT_OFFERED } from "./shop";
import { derivePicker, getColor, getGarmentType, priceLabel } from "./shop-types";

type Variation = CatalogEntry["variations"][number];

const v = (
  productId: number,
  style: string,
  color: string,
  size: string,
  priceCents: number,
  quantity: number,
): Variation => ({ productId, options: { Style: style, "Primary color": color, Size: size }, priceCents, quantity });

const entry = (slug: string, variations: Variation[], over: Partial<CatalogEntry> = {}): CatalogEntry => ({
  slug,
  listingId: 1,
  name: "Listing",
  url: "https://www.etsy.com/listing/1/x",
  state: "active",
  priceCents: 3200,
  quantity: 1,
  createdTimestamp: 1,
  variations,
  images: [],
  photos: [],
  motifName: "Logo",
  story: "Story",
  collection: "weathered-thread",
  ...over,
});

const base = [
  v(1, "Heavyweight Tee", "Ivory", "M", 3200, 5),
  v(2, "Heavyweight Tee", "Ivory", "S", 3200, 5),
  v(3, "Heavyweight Tee", "Bay", "S", 3200, 5),
  v(4, "Long Sleeve Tee", "Blue Jean", "S", 3200, 0),
  v(5, "Long Sleeve Tee", "Blue Jean", "M", 3200, 0),
  v(6, "Long Sleeve Tee", "Pepper", "S", 3800, 2),
];

describe("buildShop", () => {
  it("leaves out a combination the owner switched off on Etsy, but keeps one that is only out of stock", () => {
    const off: Variation = { ...v(7, "Heavyweight Tee", "Ivory", "L", 3200, 0), enabled: false };
    const shop = buildShop([entry("logo", [...base, off])]);
    assert.deepEqual(shop.garmentTypes[0].colors[0].sizes.map((s) => s.name), ["S", "M"], "switched-off L is not offered");

    const outOfStock = buildShop([entry("logo", [...base, v(9, "Heavyweight Tee", "Ivory", "L", 3200, 0)])]);
    assert.deepEqual(outOfStock.garmentTypes[0].colors[0].sizes.map((s) => s.name), ["S", "M", "L"], "quantity 0 stays orderable");
  });

  it("does not offer a style held back in STYLES_NOT_OFFERED, and it does not set the price", () => {
    const youth: Variation = v(11, "Youth Tee", "Ivory", "S", 2800, 5);
    const shop = buildShop([entry("logo", [youth, ...base])]);
    assert.deepEqual(shop.garmentTypes.map((t) => t.slug), ["heavyweight-tee", "long-sleeve-tee"]);
    assert.ok(STYLES_NOT_OFFERED.has("Youth Tee"));
  });

  it("does not let a switched-off cheaper combination set the price", () => {
    const cheap: Variation = { ...v(10, "Heavyweight Tee", "Ivory", "S", 2000, 3), enabled: false };
    const shop = buildShop([entry("logo", [cheap, ...base])]);
    assert.equal(shop.garmentTypes[0].colors[0].sizes[0].priceCents, 3200);
  });

  it("happy path: styles in Etsy order, authored color order, sizes ordered, lowest in-stock prices", () => {
    const shop = buildShop([entry("logo", base)]);
    assert.deepEqual(shop.garmentTypes.map((t) => t.slug), ["heavyweight-tee", "long-sleeve-tee"]);
    const tee = shop.garmentTypes[0];
    assert.deepEqual(tee.colors.map((c) => c.slug), ["ivory", "bay"], "pepper..ivory..bay order, absent colors omitted");
    assert.deepEqual(tee.colors[0].sizes.map((s) => s.name), ["S", "M"]);
    assert.equal(tee.priceCents, 3200);
    assert.equal(shop.garmentTypes[1].priceCents, 3200, "style price is the lowest across every color, Etsy stock aside");
    assert.equal(priceLabel(3200), "$32");
  });

  it("made-to-order: a combination Etsy shows at zero stock is still orderable at its price", () => {
    const longSleeve = buildShop([entry("logo", base)]).garmentTypes[1];
    const blueJean = longSleeve.colors.find((c) => c.slug === "blue-jean");
    assert.ok(blueJean);
    assert.equal(blueJean.priceCents, 3200);
    assert.ok(blueJean.sizes.every((s) => s.priceCents === 3200));
  });

  it("mixed listings: orderable if either lists it, lowest price wins", () => {
    const shop = buildShop([
      entry("a", [v(1, "Heavyweight Tee", "Bay", "S", 3600, 3)]),
      entry("b", [v(2, "Heavyweight Tee", "Bay", "S", 3400, 1), v(3, "Heavyweight Tee", "Ivory", "S", 1000, 0)]),
    ]);
    const [bay, ivory] = [...shop.garmentTypes[0].colors].sort((x, y) => (x.slug < y.slug ? -1 : 1));
    assert.equal(bay.sizes[0].priceCents, 3400);
    assert.equal(ivory.priceCents, 1000);
  });

  it("Bay is Heavyweight Tee only: dropped from every other style even when a listing lists it", () => {
    const shop = buildShop([
      entry("logo", [
        v(1, "Heavyweight Tee", "Bay", "S", 3200, 1),
        v(2, "Heavyweight Tee", "Ivory", "S", 3200, 1),
        v(3, "Long Sleeve Tee", "Bay", "S", 3200, 1),
        v(4, "Long Sleeve Tee", "Ivory", "S", 3200, 1),
        v(5, "Heavyweight Crewneck", "Bay", "S", 4800, 1),
        v(6, "Lightweight Crewneck", "Bay", "S", 4400, 1),
        v(7, "Lightweight Crewneck", "Pepper", "S", 4400, 1),
      ]),
    ]);
    const colorsOf = (slug: string) => shop.garmentTypes.find((t) => t.slug === slug)?.colors.map((c) => c.slug);
    assert.deepEqual(colorsOf("heavyweight-tee"), ["ivory", "bay"]);
    assert.deepEqual(colorsOf("long-sleeve-tee"), ["ivory"]);
    assert.deepEqual(colorsOf("lightweight-crewneck"), ["pepper"]);
    assert.equal(colorsOf("heavyweight-crewneck"), undefined, "a style left with no colors is not listed");
  });

  it("sizes are only those the listing lists", () => {
    const shop = buildShop([entry("logo", [v(1, "Heavyweight Tee", "Ivory", "S", 3200, 1), v(2, "Heavyweight Tee", "Ivory", "L", 3200, 1)])]);
    assert.deepEqual(shop.garmentTypes[0].colors[0].sizes.map((s) => s.name), ["S", "L"]);
  });

  it("excludes inactive listings and listings with no variations", () => {
    const shop = buildShop([
      entry("sold", base, { state: "sold_out" }),
      entry("none", []),
    ]);
    assert.deepEqual(shop.garmentTypes, []);
  });

  it("malformed variation fails naming the listing", () => {
    const bad: Variation = { productId: 9, options: { Style: "Tee", "Primary color": "Bay" }, priceCents: 1, quantity: 1 };
    assert.throws(() => buildShop([entry("broken", [bad])]), /listing "broken" variation 9: missing option "Size"/);
  });

  it("unknown color falls back to a neutral swatch and no photo; model never carries url or listing id", () => {
    const shop = buildShop([entry("logo", [v(1, "Tee", "Mystery Teal", "S", 3000, 1)])]);
    const color = shop.garmentTypes[0].colors[0];
    assert.equal(color.slug, "mystery-teal");
    assert.equal(color.frontImage, null);
    assert.ok(color.swatchColor);
    const json = JSON.stringify(shop);
    assert.ok(!json.includes("etsy.com") && !json.includes("listingId"));
  });
});

describe("buildMotifShops", () => {
  it("each design keeps its own prices instead of the pooled lowest", () => {
    const shops = buildMotifShops([
      entry("sea-isle", [v(1, "Heavyweight Tee", "Bay", "S", 3600, 3), v(2, "Heavyweight Tee", "Bay", "M", 3600, 0)]),
      entry("logo", [v(3, "Heavyweight Tee", "Bay", "S", 3200, 0), v(4, "Heavyweight Tee", "Bay", "M", 3200, 4)]),
    ]);
    assert.deepEqual(Object.keys(shops), ["sea-isle", "logo"]);
    const [seaIsle, logo] = ["sea-isle", "logo"].map((slug) => shops[slug].garmentTypes[0].colors[0].sizes);
    assert.deepEqual(seaIsle.map((s) => [s.name, s.priceCents]), [["S", 3600], ["M", 3600]]);
    assert.deepEqual(logo.map((s) => [s.name, s.priceCents]), [["S", 3200], ["M", 3200]]);
  });

  it("an inactive design gets an empty shop rather than borrowing another's", () => {
    const shops = buildMotifShops([entry("gone", base, { state: "sold_out" })]);
    assert.deepEqual(shops.gone.garmentTypes, []);
  });
});

describe("lookups and picker derivation", () => {
  const shop = buildShop([entry("logo", base)]);
  const pick = (over: Partial<Parameters<typeof derivePicker>[1]> = {}) =>
    derivePicker(shop, { garmentTypeSlug: "heavyweight-tee", colorSlug: "ivory", sizeName: null, hasMotif: true, ...over });

  it("unknown slugs resolve to undefined and colors are scoped to their style", () => {
    assert.equal(getGarmentType(shop, "nope"), undefined);
    const tee = getGarmentType(shop, "heavyweight-tee");
    assert.ok(tee);
    assert.equal(getColor(tee, "nope"), undefined);
    assert.equal(getColor(tee, "pepper"), undefined, "pepper exists only on the long sleeve tee");
    const longSleeve = getGarmentType(shop, "long-sleeve-tee");
    assert.ok(longSleeve && getColor(longSleeve, "pepper"));
  });

  it("Add to Bag needs a color, a size and a motif", () => {
    assert.equal(pick({ sizeName: "M" }).isAddToBagEnabled, true);
    assert.equal(pick({ sizeName: null }).isAddToBagEnabled, false);
    assert.equal(pick({ sizeName: "M", hasMotif: false }).isAddToBagEnabled, false);
    assert.equal(pick({ sizeName: "XL" }).isAddToBagEnabled, false, "unknown size");
    const zeroStock = pick({ garmentTypeSlug: "long-sleeve-tee", colorSlug: "blue-jean", sizeName: "S" });
    assert.equal(zeroStock.isAddToBagEnabled, true, "made-to-order: Etsy's zero stock does not block");
    assert.equal(zeroStock.priceCents, 3200);
  });

  it("a size chosen in one color is dropped where the color doesn't list it", () => {
    assert.equal(pick({ garmentTypeSlug: "long-sleeve-tee", colorSlug: "pepper", sizeName: "S" }).size?.name, "S");
    assert.equal(pick({ garmentTypeSlug: "long-sleeve-tee", colorSlug: "pepper", sizeName: "M" }).size, undefined, "M absent in pepper");
  });

  it("price narrows size, then color, then garment", () => {
    assert.equal(pick({ colorSlug: null }).priceCents, 3200, "garment lowest");
    assert.equal(pick({ garmentTypeSlug: "long-sleeve-tee", colorSlug: "pepper" }).priceCents, 3800, "color");
    assert.equal(pick({ garmentTypeSlug: "long-sleeve-tee", colorSlug: "pepper", sizeName: "S" }).priceCents, 3800, "size");
    assert.equal(pick({ garmentTypeSlug: null }).priceCents, null);
  });

  it("a stale color slug under another style resolves to no color", () => {
    assert.equal(pick({ garmentTypeSlug: "heavyweight-tee", colorSlug: "pepper" }).colorway, undefined);
  });
});

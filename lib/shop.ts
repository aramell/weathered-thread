/**
 * shop — the one server-only model behind every Shop surface (`/shop`, the homepage grid and
 * the Product page). It is built from the
 * synced catalog's per-variation inventory (Style x Primary color x Size). Catalog entries
 * carry the Etsy `url`, so only the url-free `Shop` shape (`lib/shop-types.ts`) may reach a
 * Client Component (NFR8): read it here, in a Server Component, and pass it down as a prop.
 */
import "server-only";

import type { CatalogEntry } from "@/content/catalog/types";
import { getListings } from "./catalog";
import { COLOR_ORDER, colorPresentation, garmentBlurb } from "./shop-presentation";
import { slugify, type Shop, type ShopColor, type ShopGarmentType, type ShopSize } from "./shop-types";

/** The only sizes offered, in display order (brand guidelines v1.0: S, M and L). A synced size outside this list is never shown. */
const SIZE_ORDER = ["S", "M", "L"];

/**
 * Colors offered on only some styles, by exact Etsy style name. Bay is Heavyweight Tee only
 * (owner decision, brand sizes & colors chart); every other style never shows it, even if a
 * synced listing still lists it. A color not named here is offered on every style.
 */
export const COLOR_STYLE_RULES: Record<string, readonly string[]> = {
  Bay: ["Heavyweight Tee"],
};

/**
 * Styles Etsy lists that the shop does not sell yet, by exact Etsy style name. To start selling
 * one, delete its line here, then add its price to `lib/price-chart.test.ts` and its copy to
 * `lib/shop-presentation.ts`. Youth is held back until there are youth photos and a chart price.
 */
export const STYLES_NOT_OFFERED: ReadonlySet<string> = new Set(["Youth Tee", "Youth Hoodie"]);

const colorOffered = (color: string, style: string): boolean => COLOR_STYLE_RULES[color]?.includes(style) ?? true;

type Cell = { priceCents: number };

/**
 * Fold active listings' variations into garment types -> colors -> sizes. Every combination a
 * listing lists is orderable at its price (the lowest across listings), whatever Etsy's
 * quantity says: pieces are made to order, so Etsy's stock count says nothing about whether
 * one can be made. The exception is a combination the owner switched off on Etsy
 * (`enabled: false`), which is left out. A variation missing Style, Primary color or Size throws, naming the listing.
 */
export function buildShop(listings: readonly CatalogEntry[]): Shop {
  // style name -> color name -> size name -> merged cell; Map keeps Etsy's first-appearance order.
  const styles = new Map<string, Map<string, Map<string, Cell>>>();

  for (const listing of listings) {
    if (listing.state !== "active" || listing.variations.length === 0) continue;
    for (const variation of listing.variations) {
      if (variation.enabled === false) continue;
      if (STYLES_NOT_OFFERED.has(variation.options.Style ?? "")) continue;
      const { Style: style, "Primary color": color, Size: size } = variation.options;
      for (const [axis, value] of [["Style", style], ["Primary color", color], ["Size", size]] as const) {
        if (!value) {
          throw new Error(`listing "${listing.slug}" variation ${variation.productId}: missing option "${axis}"`);
        }
      }
      if (!colorOffered(color, style) || !SIZE_ORDER.includes(size)) continue;
      const colors = styles.get(style) ?? new Map<string, Map<string, Cell>>();
      const sizes = colors.get(color) ?? new Map<string, Cell>();
      const previous = sizes.get(size);
      sizes.set(size, { priceCents: Math.min(previous?.priceCents ?? variation.priceCents, variation.priceCents) });
      colors.set(color, sizes);
      styles.set(style, colors);
    }
  }

  const garmentTypes: ShopGarmentType[] = [...styles].map(([styleName, colorMap]) => {
    const styleSlug = slugify(styleName);
    const colors: ShopColor[] = [...colorMap].map(([colorName, sizeMap]) => {
      const colorSlug = slugify(colorName);
      const sizes: ShopSize[] = [...sizeMap]
        .map(([name, cell]) => ({ name, priceCents: cell.priceCents }))
        .sort((a, b) => {
          const [ia, ib] = [SIZE_ORDER.indexOf(a.name), SIZE_ORDER.indexOf(b.name)];
          return (ia === -1 ? SIZE_ORDER.length : ia) - (ib === -1 ? SIZE_ORDER.length : ib);
        });
      return {
        slug: colorSlug,
        name: colorName,
        ...colorPresentation(colorSlug),
        priceCents: Math.min(...sizes.map((size) => size.priceCents)),
        sizes,
      };
    });
    const rank = (slug: string) => {
      const index = (COLOR_ORDER as readonly string[]).indexOf(slug);
      return index === -1 ? COLOR_ORDER.length : index;
    };
    colors.sort((a, b) => rank(a.slug) - rank(b.slug));
    return {
      slug: styleSlug,
      name: styleName,
      garmentBlurb: garmentBlurb(styleSlug),
      priceCents: Math.min(...colors.map((color) => color.priceCents)),
      colors,
    };
  });

  return { garmentTypes };
}

/**
 * One Shop per design, keyed by catalog slug, so a chosen design shows its own prices and
 * stock (the merged `getShop()` pools every listing, which is wrong once a design is picked).
 */
export function buildMotifShops(listings: readonly CatalogEntry[]): Record<string, Shop> {
  return Object.fromEntries(listings.map((listing) => [listing.slug, buildShop([listing])]));
}

/** Synced snapshot: enough for static params, which only need which styles and colors exist. */
export const getShop = (): Shop => buildShop(getListings());

/** One Shop per design from the synced files: the same data the bag prices from. */
export const getMotifShops = (): Record<string, Shop> => buildMotifShops(getListings());

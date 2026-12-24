/**
 * collections — display data for each collection slug used by `authored.ts`'s `collection`
 * field. Plain data, safe to import from Client Components. A catalog collection with no entry
 * here has no collection page.
 */
export type Collection = {
  slug: string;
  /** "place" collections are named for a location and set that name in Anton; "brand" is the Weathered Thread mark. */
  kind: "place" | "brand";
  /** Short name used in running copy, e.g. "the Sea Isle City collection". */
  name: string;
  eyebrow: string;
  heading: string;
  story: string[];
  /** Slug of the design whose first photo stands for the collection. Without one, the newest design does. */
  coverDesign?: string;
};

export const collections: Collection[] = [
  {
    slug: "sea-isle",
    kind: "place",
    name: "Sea Isle City",
    // Collection language from the Master Brand Guidelines; never the site tagline.
    eyebrow: "For places worth remembering",
    heading: "Sea Isle City",
    story: [
      "Inspired by the familiar places, traditions, and little details that make Sea Isle City feel like home. This collection brings local icons and memories to life through original embroidery on comfortable, everyday garments.",
    ],
    coverDesign: "sic-nautical-map",
  },
  {
    slug: "brand",
    kind: "brand",
    name: "Weathered Thread",
    eyebrow: "Collection",
    heading: "Weathered Thread",
    story: [
      "The Weathered Thread mark, stitched simply onto everyday favorites.",
    ],
  },
];

export function getCollection(slug: string) {
  return collections.find((collection) => collection.slug === slug);
}

# Catalog content

One directory per design listing. `{slug}` is the slug from `listings.json` (lowercase letters, digits, hyphens), used byte-for-byte.

```text
content/catalog/
  listings.json        # human-owned: slug -> Etsy listing_id (read by the sync)
  types.ts             # AuthoredContent (shape of authored.ts) and the merged-listing types
  registry.ts          # yours: one import + one key per listing; lib/catalog.ts reads it
  {slug}/
    synced.ts          # owned by `npm run sync:etsy`; overwritten every run — never edit
    authored.ts        # yours: motif name, story copy, collection
    index.ts           # yours: re-exports the merge; the app imports this
```

## Adding a listing

1. Add `"{slug}": <listing_id>` to `listings.json` and run `npm run sync:etsy`. This writes `{slug}/synced.ts`, including per-variation inventory. The sync needs `ETSY_REFRESH_TOKEN` in `.env.local`: run `npm run auth:etsy` once (it opens Etsy consent; register `http://localhost:3003/callback` as a redirect URI on the Etsy app first). The sync rotates the token in `.env.local` on every run; if you go ~90 days without syncing, re-run `auth:etsy`.
2. Create `{slug}/authored.ts`:

   ```ts
   import type { AuthoredContent } from "../types";

   export const authored = {
     motifName: "SIC Water Tower",
     story: "A water tower on the skyline means you're close.",
     collection: "sea-isle",
   } as const satisfies AuthoredContent;
   ```

3. Create `{slug}/index.ts`:

   ```ts
   import { authored } from "./authored";
   import { synced } from "./synced";

   export const listing = { ...synced, ...authored } as const;
   ```

4. Register it in `registry.ts` so the app can read it: import the listing and add it under its slug.

   ```ts
   import { listing as sicWaterTower } from "./sic-water-tower";
   import type { CatalogListing } from "./types";

   export const registry = { "sic-water-tower": sicWaterTower } as const satisfies Record<string, CatalogListing>;
   ```

   `check:catalog` verifies `registry.ts` against `listings.json` and the directories, so a listing you forget here (or a key with no listing behind it) fails the check instead of silently missing from the site.

5. Run `npm run check:catalog`. It fails if a file is missing, a field is blank, `collection` is not a slug, `index.ts` is not the exact merge, or `listings.json`, `registry.ts` and the directories disagree on the slugs (or a registry entry is not its directory's `listing`). Also run `npx tsc --noEmit`: only the type checker catches an extra or misspelled field in `authored.ts` (via `satisfies`), and `check:catalog` does not type-check.

Renaming or removing a listing means changing the directory, the `listings.json` key and the `registry.ts` key together; `check:catalog` names whichever slug you missed.

App code reads listings only through `lib/catalog.ts` (`getListings`, `getListing(slug)`, `getListingsByCollection`). Only `lib/catalog.ts` is `server-only` (a merged listing carries the Etsy `url`, which must never reach a client bundle), so import `registry.ts` through it and never pass an entry or its `url` as a prop to a Client Component.

## Hiding a design (staging a launch)

Add `hidden: true` to the design's `authored.ts` to keep it off the site: it leaves the shop, the collection page, its own page (404) and the bag, and nothing else changes. Remove the line (or set `hidden: false`) to show it again. The files, photos and Etsy listing are untouched, so a hidden design can be fully prepared before launch.

```ts
export const authored = {
  motifName: "Pickleball",
  // ...
  hidden: true,
} as const satisfies AuthoredContent;
```

## Photos follow Etsy automatically

The photos the site shows are copies in `public/images/designs/{slug}/NN.jpg`, listed in each design's `authored.ts`. The sync workflow runs `npm run sync:photos` after `sync:etsy`, so the copies match the listing's photos: same photos, same order (the first is the thumbnail), each scaled to fit 1600px. You can run it by hand too: `npm run sync:photos`, or `npm run sync:photos -- sic-wave` for one design.

Each photo in `authored.ts` carries `etsyImage`, Etsy's id for the picture, and photos are matched by it. A photo you only reorder on Etsy keeps its file and alt text; a photo you add is downloaded; a photo you delete on Etsy is deleted here. Only the `photos` list in `authored.ts` is rewritten.

**Alt text:** a new photo gets the alt text from Etsy if you wrote any there, otherwise a placeholder, `Design name, photo N`, and the run shows a warning listing them. Replace each placeholder with a real description in `authored.ts` (keep the `etsyImage` line); the next sync leaves your wording alone.

A new design has no `photos` list yet: add `photos: [],` to its `authored.ts` and run `npm run sync:photos -- {slug}`. If one design fails to download, it is left exactly as it was and the workflow fails at the end (prices still sync and commit first).

Only active listings can be synced: Etsy returns 404 for an inactive one, so add an inactive listing to `listings.json` after you reactivate it.

Re-running the sync only ever rewrites `synced.ts`; `authored.ts` and `index.ts` are never touched.

`motifName` is deliberately not called `name`: the synced Etsy title is `name`, and the merge must not shadow it. Which one the site displays is decided where it is rendered.

## Reviews follow Etsy automatically

`sync:etsy` also copies each listing's Etsy reviews into `synced.reviews` (rating, text and date, newest first). A design page shows a "What customers say" section once the design has a review, and its search-engine markup carries the average rating. Nothing is typed by hand: a review appears after the next sync, and a review Etsy removes disappears.

Etsy does not give buyer names, so each review is credited "Etsy buyer" and a month, and the markup carries only the rating, not individual reviews. Buyer ids and buyer photos are not stored. A rating left without words counts toward the average but is not listed. A design with no reviews shows no section and no rating.

## Automatic sync

`.github/workflows/sync-etsy.yml` runs `npm run sync:etsy` every 6 hours (and on demand from the Actions tab), then commits any change to `content/catalog/` to `main`; the push triggers the Vercel deploy. It needs two repo secrets, `ETSY_API_KEY` and `ETSY_REFRESH_TOKEN`, set with `gh secret set`. The site itself never calls Etsy: it only reads the committed files.

Etsy issues a new refresh token every time one is used, and a token that sits unused goes stale, so a token stored once in a secret stops working after a while. The workflow therefore carries the rotated token from run to run in the Actions cache (`scripts/etsy-token-cache.ts`): each run starts from the last run's token and saves the new one, even if the sync fails afterwards. The `ETSY_REFRESH_TOKEN` secret is only the starting point. If the cache is ever empty (evicted, or the repo had no runs for a week) the job falls back to the secret, and if the secret is replaced the job uses the new one.

When the job fails with `refresh_token is invalid`, run `npm run auth:etsy` locally and replace the secret: `gh secret set ETSY_REFRESH_TOKEN < <(grep ^ETSY_REFRESH_TOKEN= .env.local | cut -d= -f2-)`. Then re-run the workflow from the Actions tab.

## Turning a combination off

Switching a style/color/size off on Etsy (the offering's on/off toggle) writes `"enabled": false` on that variation in `synced.ts` at the next sync, and the shop stops offering it. A stock count of 0 does not: pieces are made to order, and Etsy reports "not stocked" as 0, so only the toggle counts.

## Styles held back from the shop

Etsy can list a style the site isn't ready to sell. `STYLES_NOT_OFFERED` in `lib/shop.ts` names those by their exact Etsy style name; they stay in `synced.ts` but never reach the shop, the bag or the "from" prices. It currently holds `Youth Tee` and `Youth Hoodie`. To start selling one, delete it from that set, add its price to `lib/price-chart.test.ts`, its copy to `lib/shop-presentation.ts`, and its sizes to `SIZE_ORDER` in `lib/shop.ts` if it needs XS or XL (only S, M and L are offered today).

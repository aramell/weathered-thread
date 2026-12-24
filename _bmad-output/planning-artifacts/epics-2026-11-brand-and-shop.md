# Epics: Brand and Shop Revision (Nov 2026)

Source: `prds/prd-weathered-thread-2026-11-20/prd.md` (FR16 to FR32). Continues numbering from `epics.md` (Epics 1 to 4). Epic 4 there (Etsy hand-off) is superseded by Square hosted checkout; refreshing `epics.md` is a separate housekeeping item.

Before any story: read the relevant guide in `node_modules/next/dist/docs/` (AGENTS.md). Restoring `stash@{0}` (Square checkout WIP) is tracked separately and should land first or be rebased deliberately, since Stories 5.1, 6.2 and 6.3 touch the same files.

## FR coverage

| FR | Story |
|---|---|
| FR16 | 5.2 |
| FR17 | 5.3 |
| FR18, FR21 | 5.4 |
| FR19 | 5.5 |
| FR20 | 5.2, 5.3 |
| FR22 | 5.1 |
| FR23 | 7.1 |
| FR24 | 7.2 |
| FR25 | 7.3 |
| FR26 | 6.1 |
| FR27, FR28 | 6.2 |
| FR29, FR30 | 6.3 |
| FR29 (favicon) | 6.4 |
| FR31 | 8.1 |
| FR32 | 8.2 |

Order: Epic 5, then 6, then 7, then 8. Epic 8 is blocked on assets.

---

## Epic 5: Fix what's broken

Make the shop truthful and reachable before changing how it looks.

### Story 5.1: Collections index resolves (built, in review)
As a visitor, I want the Collections link to work, so that I can browse by place.
- **Given** the header link to Collections, **when** I follow it, **then** `/collections` renders a page listing every collection with a link to each.
- **Given** any collection slug in `lib/collections.ts`, **when** I open `/collections/{slug}`, **then** it renders, not a 404.
- A test fails the build if a nav link has no matching route.
- Verify the 404 cause in the browser first (PRD A-1).

### Story 5.2: Bay only on Heavyweight Tee; size list from data (built, in review)
- **Given** Bay is Heavyweight Tee only (decided), **when** any other style is shown, **then** Bay is not offered for it.
- The rule lives in one place (a catalog or shop-presentation rule), not per page.
- **Given** the shop model, **then** sizes shown equal those in the synced data. Trim unused `2XL`/`3XL` from `SIZE_ORDER` in `lib/shop.ts`.
- Test: a Bay variation on a non-tee style never reaches the rendered shop.

### Story 5.3: Prices match the owner's chart (built, in review)
- **Given** the owner's pricing chart, **when** every style, color and size is compared with the site, **then** all prices match, or each difference is listed and explained.
- Find the root cause (hypothesis: lowest-price-across-listings in `lib/shop.ts`) before changing code. Add a test with chart values as fixtures.
- Chart received (Collections & Pricing). Price screenshot still not seen.

### Story 5.4: All active designs appear; Etsy changes flow through (built, in review)
- **Given** the owner has run `npm run auth:etsy`, **when** the sync runs, **then** every active listing the owner intends to sell is in `content/catalog` (15 expected).
- **Given** updated photos on Etsy, **when** the documented refresh step runs, **then** the site serves the new images and the old ones are removed.
- Each new design gets authored story content (`authored.ts`) and passes the registry drift check (Story 2.4).
- Done: 4 new active designs synced and authored (13 shown). 2 listings are inactive on Etsy and cannot be synced until reactivated. `npm run sync:photos` is the refresh step (see `content/catalog/README.md`).

### Story 5.5: Hide and unhide a design (built, in review)
- **Given** a design marked hidden, **when** any listing, search, collection or direct URL is requested, **then** the design is not shown (direct URL returns not found).
- **Given** the flag is removed, **then** it reappears with no other change.
- Default mechanism: a `hidden` field in repo-authored content (OQ-3).

---

## Epic 6: Brand alignment

Bring the site to the Master Brand Guidelines v1.0. Palette already matches and needs no work.

### Story 6.1: Anton for location wording (built, in review)
- Anton is loaded via `next/font` and exposed as a font token with uppercase, slightly tracked styling.
- Applied only to place names: the Sea Isle story heading, the collection label on design tiles, and place-collection page headings. A `kind: "place" | "brand"` field on collections decides it.
- The "Weathered Thread" brand heading and all other display type stay Fraunces.
- Verified in browser on the Deep Harbor block at mobile width (OQ-6). `DESIGN.md` documents four typefaces and Anton's single job.

### Story 6.2: Eyebrow and tagline copy (built, in review)
- Sea Isle eyebrow is "For places worth remembering" on the collection page and the home page block; both read it from `lib/collections.ts`. "Launch Collection" is removed.
- Remove the trailing "Made to remember." from the brand collection story and from `wt-horizontal-logo/authored.ts`. The exact tagline remains only on the home page, About page and page title.
- Meta description is unchanged.

### Story 6.3: Logos and brand rules (built, in review)
- **Given** the approved logo files (OQ-4), **when** the logo appears, **then** the exact files are used, unaltered, with clear space.
- Search confirms no lighthouse reference and no unlocked Weathered Clay.
- Logo files received (lockup, stacked, WT mark). Header done; the stacked logo is shipped for the About/homepage work in Epic 8.

### Story 6.4: Favicon from the approved WT mark
Every tab, bookmark and Google result for the site still shows the default Next.js icon: `app/favicon.ico` is the create-next-app original, never replaced since the initial commit. Story 6.3 shipped the approved logo files but left the favicon undone. It is the smallest brand cue the site has and a visitor sees it before anything else.

- **Given** a visitor opens any page, **when** the browser tab or bookmark shows the site icon, **then** it is the Weathered Thread WT mark, not the Next.js default.
- **Artwork:** the approved `WT_Mark.png`, scaled only. It is never recolored, redrawn or cropped (FR29). It sits centered on a square Warm Parchment (`#F4F0E7`) tile with clear space. The tile is a surface, not a change to the logo, and it keeps the navy mark readable in dark browser themes (the approved logo is navy on transparent, light surfaces only).
- **Files** use the Next.js app-icon file conventions in `app/` (read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/app-icons.md` first, per AGENTS.md): a replacement `favicon.ico` (16, 32, 48 px), an `icon.png`, and an `apple-icon.png` (180 px). No hand-written `<link>` tags in `app/layout.tsx`.
- **Legibility gate:** checked at 16 px and 32 px in a real browser tab, light and dark browser theme. The mark is a wide 2:1 script, so 16 px is the risk. If it is not legible, stop and ask Andrew for a purpose-made square icon file. Do not crop to the "t" or redraw it to make it fit.
- **Guardrail:** `lib/brand-rules.test.ts` fails if `app/favicon.ico` is still the create-next-app original (MD5 `c30c7d42707a47a3f4591831641e50dc`), so the default cannot quietly return. The source `WT_Mark.png` hash pin already there stays untouched.
- **Verified in browser:** `/` and one non-home route show the new icon after a hard reload (browsers cache favicons hard), and `npm run lint`, `npm run build` and `npm run test:catalog` pass.
- **Out of scope:** web manifest and maskable/PWA icons, the Open Graph share image, a dark-mode icon variant, and any change to the header logo.
- **Open question for Andrew:** is the full WT mark on a parchment tile the icon you want, or do you have a square icon in mind? The default above ships without waiting on an answer; the legibility gate decides whether we need one.
- Unblocked now; the approved mark is already in `public/images/brand`.

---

## Epic 7: Simplified design-first picker

### Story 7.1: Design locked on the product page (built, in review)
- **Given** I chose a design on Shop or a collection, **when** I reach its product page, **then** I can change only style, color and size.
- The design switcher is removed from the product page.
- The bag and checkout flows are unchanged. Existing picker tests are updated, not deleted.

### Story 7.2: Color names on swatches (built, in review)
- **Given** any style's colors, **then** each swatch shows its name as visible text, and the selected color's name is announced to screen readers.
- Tap targets stay at least 44px.

### Story 7.3: Comfort Colors quality section
- A short section on the product page and the cotton line are written from the owner's Comfort Colors tile.
- No claim appears that the tile or supplier facts don't support (guide section 6).
- **Blocked by** OQ-4 (tile image).

---

## Epic 8: Homepage and About

Blocked on assets. Do last.

### Story 8.1: Homepage shows what the product is (built with stand-in photos, in review)
- The approved logo and a few of Andrew's real photos show embroidered pieces clearly, in the baseline section order (FR15).
- Alt text describes the motif and place. No generated imagery.
- **Blocked by** OQ-4 (logo, photos).

### Story 8.2: About page (built, in review)
- The About page uses Andrew's supplied copy verbatim, ending with the "Shop the Collection" call to action linking to the Sea Isle collection.
- Photo slots hold placeholders until images arrive and are clearly marked for later.
- Unblocked now; only the photos wait.

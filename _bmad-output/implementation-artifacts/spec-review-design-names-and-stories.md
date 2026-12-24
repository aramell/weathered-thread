---
title: 'Review design names and story lines against the Etsy listings'
type: 'content'
created: '2026-12-23'
status: 'ready-for-dev'
owner: 'Andrew / Katie (owner copy decisions)'
---

## Story

As the shop owner, I want every design's name and short story line to be copy I have reviewed against my Etsy listings, so the site says what I would say and matches Etsy where it should.

## Why this exists

Each design's display name and one-line story live in `content/catalog/<slug>/authored.ts`. They are not synced from Etsy. Most were drafted during the build (partly condensed from the Etsy descriptions, partly written fresh) and have not had an explicit owner review. The Etsy listing titles are long search-style titles ("Sea Isle Water Tower Embroidered Shirt | Sea Isle City Crewneck and Tees | Comfort Colors | Boutique Apparel"), so names cannot be copied from Etsy as-is; they have to be shortened by hand.

## Where this copy shows up

- `motifName`: design tiles, the design page heading, Square line items ("Water Tower — Crewneck, Bay, L"), the order email, and the Product markup Google reads.
- `story`: the first line on a design's page, above the full Etsy description (which is synced from Etsy and already shown in full).

## Current copy (as of 2026-12-23, after PRs #39 and #40)

| Slug | Name | Story | Collection |
|------|------|-------|------------|
| `sic-exit-17` | Exit 17 | The familiar Exit 17 sign, stitched in. A reminder of the road that always leads back to Sea Isle City. | sea-isle (hidden) |
| `sic-iconic-boat` | Iconic Boat | Some things just say Sea Isle. | sea-isle |
| `sic-lobster-loft` | Lobster Loft | A red lobster with "Lobster Loft" arched above and "Sea Isle City" below. | sea-isle |
| `sic-nautical-map` | Nautical Map | An embroidered map, sailboat and Sea Isle City lettering, inspired by the shoreline and familiar waters. | sea-isle |
| `sic-pickleball` | Pickleball | A little something for the people who like their summers with a side of friendly competition. | sea-isle |
| `sic-seagull-fry` | Seagull with a French Fry | You bring the fries. The seagulls make their move. | sea-isle |
| `sic-smile` | Smile, You're in Sea Isle | A smiling sun and the words "Smile, You're in Sea Isle": the feeling of arriving at the shore and knowing you're exactly where you want to be. | sea-isle |
| `sic-terrapin-turtle` | Terrapin Turtle | A little terrapin turtle above the words "Sea Isle City". | sea-isle |
| `sic-water-tower` | Water Tower | A water tower on the skyline means you're close. One of Sea Isle City's most recognizable landmarks. | sea-isle |
| `sic-wave` | Sea Isle Wave | A simple wave paired with the words "Sea Isle City", an everyday reminder of a place worth remembering. | sea-isle |
| `weathered-thread-logo` | Stacked Logo | A simple expression of the Weathered Thread mark, stitched for everyday wear. The WT signature and the Weathered Thread name, embroidered in a stack. | brand |
| `wt-horizontal-logo` | Horizontal Logo | The signature Weathered Thread logo, stitched simply onto an everyday favorite. | brand |
| `wt-minimalist-logo` | Minimalist WT Logo | The WT mark, for everyday wear. | brand |

## Worked example: Iconic Boat

The Etsy listing opens with a heading and a one-line tagline, then a longer paragraph:

> SEA ISLE CITY ICONIC BOAT🚤
>
> Some things just say Sea Isle.
>
> Inspired by the iconic boats and easygoing days that are part of life at the shore, this original Weathered Thread design features a small embroidered iconic Sea Isle City rowboat. A simple coastal keepsake for beach days, summer traditions, and the places that feel like home.

|  | Before | Now (applied in PR #39) |
|--|--------|-------------------------|
| Name | Iconic Boat | Iconic Boat (kept; Etsy's heading is "Sea Isle City Iconic Boat") |
| Story | A small embroidered rowboat, the kind of easygoing shore day that brings you back to Sea Isle City. | Some things just say Sea Isle. |

The Etsy tagline is the best fit for the one-line story slot. The full description (including the longer paragraph) is already shown on the design page, so using the tagline avoids saying the same thing twice. Other listings follow a similar shape (heading, tagline, longer paragraph), but not all: the Minimalist WT Logo listing has no intro at all.

## Progress

- Done: Iconic Boat and Seagull with a French Fry (Etsy taglines, #39); Pickleball (Etsy line, #40).
- Done: "stitched small and understated" wording removed from Terrapin Turtle, Lobster Loft, Water Tower, Minimalist WT Logo and Stacked Logo (#40).
- Still to review: Sea Isle Wave, Smile, Nautical Map, Exit 17, Horizontal Logo (its "stitched simply" wording was left alone), and the two logo lines that now read thin (Minimalist WT Logo, Stacked Logo).

## Steps

1. Open each listing on Etsy (the URL is in `content/catalog/<slug>/synced.ts`). Etsy blocks automated fetching, so copy from the browser. The synced description is also in that file, and is refreshed every 6 hours.
2. For each design, decide the **name** (short, Title Case, no "Embroidered Shirt" or shop keywords) and the **story** (one or two sentences; the first line of the Etsy description is often a good source, and the Minimalist WT Logo listing has no intro paragraph to borrow).
3. Edit only `motifName` and `story` in that design's `authored.ts`. Never edit `synced.ts` (the sync overwrites it).
4. Run `npx tsc --noEmit` and `npm run check:catalog`.
5. Check a design page and the shop in the browser: the name and story read well, nothing is cut off.
6. Commit and open a PR.

## Acceptance

- Each of the 13 designs has a name and story the owner has read and approved.
- Names stay short and consistent in style (the current set mixes plain names with "Smile, You're in Sea Isle" and "Seagull with a French Fry"; decide whether that is intended).
- `synced.ts` files are unchanged, and `check:catalog` and the test suite pass.

## Notes

- Changing a name changes it in Square line items and order emails from then on; past orders keep the old name.
- `sic-exit-17` is hidden because its Etsy listing returns 404. It can be reviewed now and shown later.
- A one-time import from Etsy is possible but gives uneven results: the first line of several Etsy descriptions is a heading ("SEA ISLE CITY") rather than a name, and the Minimalist WT Logo has none. Treat Etsy as a source to copy from by hand, not something to automate.

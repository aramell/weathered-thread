---
title: 'Story 6.4: Favicon from the approved WT mark'
type: 'feature'
created: '2026-12-23'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Every tab, bookmark and Google result shows the default Next.js icon: `app/favicon.ico` is the create-next-app original (MD5 `c30c7d42707a47a3f4591831641e50dc`), never replaced. Story 6.3 shipped the approved logo files but left the favicon undone.

**Approach:** Build the site icons from the approved `public/images/brand/WT_Mark.png`, scaled only (never recolored, redrawn or cropped), centered with clear space on a square Warm Parchment (`#F4F0E7`) tile so the navy mark stays readable in dark browser themes. Ship them through Next's app-icon file conventions (`app/favicon.ico` 16/32/48 px, `app/icon.png`, `app/apple-icon.png` 180 px), no hand-written `<link>` tags. Legibility gate: if the mark is not legible at 16 and 32 px in a real tab, stop and ask Andrew for a purpose-made square icon. Add a `lib/brand-rules.test.ts` check that the create-next-app default favicon cannot return. **Decision (Andrew, 2026-12-23):** the mark fails the 16 px legibility gate (32 px reads fine); ship the full mark on the parchment tile as is, with no crop and no waiting on a supplied icon. Out of scope: web manifest and PWA icons, Open Graph image, dark-mode variant, header logo changes.

</frozen-after-approval>

## Implementation Notes

- Generated provisional icons from `WT_Mark.png` with `sharp`: transparent margin trimmed (ink untouched), mark scaled to 80% of a Warm Parchment tile, `favicon.ico` holds 16/32/48 px PNGs, `icon.png` 512 px, `apple-icon.png` 180 px. Files are in the working tree, uncommitted.
- Legibility gate: 32 px reads as the "wt" script. 16 px does not: the 1 px strokes blur to a pale squiggle; widening the mark to 94% of the tile did not help. Stopped per the spec and asked; Andrew chose to ship as is (recorded in the Intent).
- Added `lib/brand-rules.test.ts` check: `app/favicon.ico` is not the create-next-app original (SHA-256 `2b8ad2d3…5932`), is a valid ICO with 16 and 32 px images, and `icon.png`/`apple-icon.png` exist.
- Verified: `npm run test:catalog` (231 pass), `npm run lint` clean, `npm run build` clean (`/icon.png`, `/apple-icon.png` prerender). With `next start`, `/` and `/shop` both emit the `rel="icon"` (ico, 512 png) and `apple-touch-icon` (180) tags and all three files return 200. Not checked: a physical browser tab strip (cannot be screenshotted); hard-reload after deploy, since browsers cache favicons hard.
- Regeneration recipe (the script is not in the repo): `sharp` on `WT_Mark.png` -> `.trim()` -> resize to 80% of tile width -> centered on a `#F4F0E7` square; ICO is hand-packed PNGs at 16/32/48; `icon.png` 512; `apple-icon.png` 180.
- Review: run inline by the builder, not by a context-free subagent (no explicit go-ahead to launch subagents this session).

## Review Triage Log

- **[low, rejected]** Next advertises `favicon.ico` as `sizes="48x48"` only (largest image), so the 16/32 px images in the ICO are not declared. Browsers still pick the best image inside an ICO and `icon.png` is also linked; changing it would mean hand-written link tags, which the spec forbids.
- **[low, rejected]** The generation script is not in the repo, so regenerating needs the recipe above. Developer-only, rarely hit; the approved mark's hash is pinned, so a changed mark is caught.
- **[accepted by owner]** 16 px tabs show a faint squiggle. Andrew chose to ship as is.
- **[false]** Trimming transparent margin might count as cropping the logo. The ink is untouched; only the empty canvas around it is discarded before scaling.


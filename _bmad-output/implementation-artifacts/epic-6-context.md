# Epic 6 Context: Brand alignment

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Bring the site into line with the Master Brand Guidelines v1.0 (Nov 2026): the right typeface for location wording, disciplined tagline and eyebrow copy, and the approved logo files used exactly as supplied wherever the brand mark appears. The palette already matches and needs no work. The epic keeps the owner's brand rules from drifting by pinning them in tests.

## Stories

- Story 6.1: Anton for location wording
- Story 6.2: Eyebrow and tagline copy
- Story 6.3: Logos and brand rules
- Story 6.4: Favicon from the approved WT mark

## Requirements & Constraints

- The approved logo files are used unaltered wherever the logo appears. The logo is never recreated in a font or redrawn, and never recolored or cropped.
- The approved logos are navy on transparent and are for light surfaces only.
- No lighthouse imagery or reference appears anywhere. Weathered Clay is not used until its hex is confirmed; never invent a value.
- The exact tagline ("Made to Remember. Stitched in.") lives only on the home page, About page and page title.
- Anton is for place names only; never for the logo, general headlines or body copy.

## Technical Decisions

- Brand colors are tokens in `app/globals.css`; Warm Parchment (`#F4F0E7`) is the site canvas and never swapped for pure white.
- `lib/brand-rules.test.ts` (run via `npm run test:catalog`) pins the SHA-256 prefixes of the three approved logo PNGs in `public/images/brand` and bans forbidden references in source. New brand rules are added there.
- The header uses the WT mark below the `md` breakpoint and the horizontal lockup at `md` and above.

## Cross-Story Dependencies

- Story 6.4 builds on 6.3: it reuses the shipped `WT_Mark.png` and the brand-rules test file.

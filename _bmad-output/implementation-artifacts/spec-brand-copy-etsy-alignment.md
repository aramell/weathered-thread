---
title: 'Align homepage, About and Sea Isle City copy with the Etsy brand story'
type: 'feature'
created: '2026-12-24'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The site tells a narrower story than the Etsy shop: it talks about towns only, treats Sea Isle City as the whole brand in places, and writes the tagline two ways.

**Approach:** Use the owner's Dec 2026 copy word for word: the new homepage headline (tagline beneath it) and introduction, the new About text in place of the Nov 2026 text, and the new Sea Isle City introduction. Use the Nautical Map crewneck photo as the Sea Isle City collection picture. Write the tagline only as "Made to Remember. Stitched in." No founder introduction until the owner writes one. The About photo swap, the homepage photo sequence, custom embroidery, contact, nav and footer links are separate work.

</frozen-after-approval>

## Implementation Notes

- Homepage: headline, tagline beneath it, photos, then the three-paragraph introduction, so the photos stay high on the page.
- About: the four photos stay, spread between the new paragraphs. Its button now goes to all designs, not Sea Isle City.
- `coverDesign` on a collection picks its picture; if that design is hidden or delisted, the newest one shows.
- Shoppers now read "design" instead of "motif", and signup lines no longer say "towns".
- The ruled-out words in `lib/brand-rules.test.ts` come from section 3 of the owner's Dec 2026 brief.
- Checked by screenshot at 1280px and 500px.

## Review Triage Log

- [medium → patch] Signup copy still said "new towns". Fixed.
- [medium → patch] Cover test would fail when Etsy delists the cover. It now checks authored content only.
- [false] Cover without photos leaves an empty tile. The cover's authored photos are now tested.
- [false] About sections need labels. An unnamed `section` is not a landmark, and the owner's copy has no headings.
- [low → patch] Outdated stand-in comment on an About photo. Removed.
- [false] About lost the variation note and Sea Isle City mention. The owner replaced the text; product pages keep the variation note.
- [false] Headline wraps badly on phones. Three lines at 500px, photos still in view.
- [false] Homepage and About repeat each other, with one word different. Both are the owner's exact text.
- [low, rejected] Copy tests read source, not rendered markup. Good enough to catch drift.
- [low → patch] Ruled-out wording was not checked in design stories. Added.
- [low, rejected] Collections page description is plain but accurate.
- [low, rejected] Long Sea Isle City search description. Search engines shorten it themselves.
- [low → patch] Trailing whitespace. Fixed.
- [low → patch] Empty notes. Filled in above.

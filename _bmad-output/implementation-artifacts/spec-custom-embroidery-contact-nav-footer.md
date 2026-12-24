---
title: 'Custom Embroidery and Contact pages, with nav and footer'
type: 'feature'
created: '2026-12-24'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Shoppers cannot learn that Weathered Thread takes custom work, there is no contact page, and the footer has no logo, contact address or shop links.

**Approach:** Add `/custom-embroidery` with the owner's two kinds of custom work ("Make an existing design your own", "Create something new") and a request to get in touch before ordering. Add `/contact`, a plain page with `hello@weatheredthread.com` and no form. The nav becomes Shop, Collections, Custom Embroidery, About, Contact. The footer gains the approved logo, the contact address, Shipping & Returns and social links. Only confirmed accounts are linked: Etsy now, Instagram and Facebook once the owner sends them. State no prices or turnaround for custom work, since none are confirmed.

</frozen-after-approval>

## Implementation Notes

- Built on `brand-copy` (PR #45), whose footer and brand tests this extends.
- Five links do not fit beside the logo under 1024px, so they move into a MENU drop-down there (`components/mobile-menu.tsx`, a native `<details>`).
- The logo is navy on transparent, so the footer gained a light band above the Deep Harbor one.
- The Etsy shop address came from Etsy's API: it is the shop that owns the synced listings.
- The bag has no field for a custom detail, so the page asks people to write first for both kinds of custom work, not only new designs.
- Contact address now comes from `CONTACT_EMAIL` in `lib/site.ts` everywhere.
- PRD (FR33, FR34, non-goal removed), DESIGN.md and the improvements backlog updated to match.
- Checked in Chrome at 375px, 800px and 1024px; the menu closes on a link, Back, Escape, an outside tap and focus leaving it.

## Review Triage Log

- [medium → patch] Menu stayed open on an outside tap. Fixed.
- [low → patch] Escape only worked with focus inside the menu. Fixed.
- [low → patch] Header stopped sticking at 768px while the menu runs to 1024px. Both now switch at 1024px.
- [low → patch] Menu button gave no sign it was open. It now reads Close.
- [low, rejected] No current-page marker in the nav. It never had one.
- [medium → defer] Exchange and processing terms do not mention custom pieces. Needs the owner's decision.
- [low, rejected] Contact Us leads to a page with the same address. That page says what to include.
- [low, rejected] Product page mentions custom work only near the bottom. The Custom Embroidery page says to write first.
- [low → patch] Photo could pass for a custom example. Captioned as one of our designs.
- [low → patch] Price and time check was narrow. Widened.
- [low → patch] Logo band test did not check the band. Fixed.
- [low → patch] Nothing checked that the menu gets the nav links. Added.
- [low → patch] EXPERIENCE.md, DESIGN.md and backlog item A1 were out of date. Updated.
- [false] Problem statement mentions shop links the footer lacks. It means the Etsy shop link, which is there.
- [low → patch] Comment on how the Etsy address was confirmed contradicted itself. Reworded.
- [low, rejected] No share image on the two pages. Same as the other static pages.

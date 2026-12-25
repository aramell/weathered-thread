# Site improvements backlog (Dec 2026)

Ideas for what to add after the Nov 2026 launch. **Nothing here is built.** Each item is written so it can be picked up with `bmad-spec` (turn into a spec or stories) and then `bmad-build`.

Written 23 Dec 2026. Grounded in the code and planning docs at that date: Etsy catalog sync, Square hosted checkout, Resend for the owner's order email, Etsy reviews section, homepage email signup, Vercel Analytics.

## How to use this

1. Pick an item (or a group) and run `bmad-spec` on it, pointing at its ID below.
2. Check the **Needs from owner** line first. Items with a blocker should not start until it is answered.
3. Keep to the guardrails in the next section.

## Guardrails (from the PRD and brand guidelines)

- PRD non-goals stand: no kids, accessories, accounts, carousels or popups.
- No new fonts, colors or visual effects beyond the guidelines. Anton is for place names only.
- Tagline appears only as exactly "Made to Remember. Stitched in."
- No lighthouse imagery. Weathered Clay stays unused until its hex is confirmed.
- Claims about garments come only from verified supplier facts.
- Prices come from Etsy; Square only charges what the catalog says.
- Next.js here has breaking changes: read the relevant page in `node_modules/next/dist/docs/` before writing code (see `AGENTS.md`).

## Summary

| ID | Idea | Group | Effort | Blocked on owner? |
|----|------|-------|--------|-------------------|
| A1 | FAQ and contact page | Quick win | S | Copy |
| A2 | Size and fit guide | Quick win | S | Size chart data |
| A3 | Care instructions | Quick win | S | Care facts |
| A4 | Real photography | Quick win | Owner task | Photos |
| A5 | Social proof near Add to bag | Quick win | S | No |
| B1 | "More from this collection" row | Selling more | S | No |
| B2 | Free-shipping progress bar | Selling more | S | Threshold decision |
| B3 | Gift options (note, gift cards) | Selling more | M | Decision |
| B4 | Back-in-stock / notify me | Selling more | M | No |
| B5 | Branded buyer order confirmation email | Selling more | M | Copy approval |
| C1 | New collections | Growth | L | Content and photos |
| C2 | Journal / place stories | Growth | M | Copy |
| C3 | Open Graph share images per design | Growth | S | No |
| C4 | Product structured data (JSON-LD) | Growth | S | No |
| C5 | Welcome discount and welcome email | Growth | M | Discount decision |
| C6 | Instagram feed strip | Growth | M | Account and approach |
| D1 | Owner status view (sync, hidden designs) | Operations | M | No |
| D2 | Refund and cancel handling | Operations | M | Policy |
| D3 | Custom analytics events | Operations | S | No |

Effort: S is under a day, M is one to three days, L is a content project.

---

## A. Quick wins

### A1. FAQ and contact page
- **Update 2026-12-24:** the contact half is built (`/contact`). Only the FAQ is left.
- **Why:** `/shipping-returns` exists but there is nowhere to ask about sizing, care or processing time. Fewer support emails, more confidence at the buy button.
- **Scope:** new `app/(site)/faq/page.tsx`; link from `components/footer.tsx` and the nav test in `lib/nav-routes.test.ts`; add to `sitemapPaths` in `lib/seo.ts`. Reuse the handmade-variation and processing-time copy already on the About page. Contact is `hello@weatheredthread.com`.
- **Acceptance:** page resolves, no dead nav links (existing test), appears in the sitemap, reads in brand voice.
- **Needs from owner:** the questions and answers; confirm the public contact address.

### A2. Size and fit guide
- **Why:** sizes are S, M and L only, so one short chart on the product page answers the most common pre-purchase question.
- **Scope:** a collapsible or inline block in the product page, near the size picker (`components/product-picker-shell.tsx`). Data in one content file, per style.
- **Needs from owner:** measurements per style (Heavyweight Tee, Long Sleeve Tee, Heavyweight Crewneck, Lightweight Crewneck). Do not invent them.

### A3. Care instructions
- **Why:** embroidered, garment-dyed pieces raise care questions.
- **Scope:** short block on the product page next to the Comfort Colors section (`components/comfort-colors-section.tsx`), or a section of the FAQ.
- **Needs from owner:** the care wording, or confirmation to use the supplier's published instructions. Claims must be verified (FR25).

### A4. Real photography
- **Why:** probably the biggest conversion lever. The launch checklist still lists the homepage hero stand-ins, About page placeholders and the four shared per-color garment photos.
- **Scope:** owner task. Dev work is swapping files and running `npm run sync:photos` where Etsy photos apply.
- **Tracked in:** `launch-checklist-2026-11.md`.

### A5. Social proof near Add to bag
- **Why:** the site already pulls Etsy reviews (`lib/etsy-reviews.ts`, `components/reviews-section.tsx`). Showing a star count or one pull quote near the buy button reuses that data.
- **Scope:** small summary component fed by the existing reviews data; renders nothing if a design has no reviews. Use only real review text, unedited.
- **Acceptance:** shows count and average only when reviews exist; no layout shift; accessible text, not just stars.

---

## B. Selling more per visit

### B1. "More from this collection" row
- **Why:** the Sea Isle designs are the whole catalog today, so cross-linking keeps a visitor browsing.
- **Scope:** row of design tiles below the picker, from the collection read layer (`lib/collections.ts`, `lib/catalog.ts`), excluding the current design and any hidden design. Reuse `components/motif-tile.tsx` or `product-card.tsx`.
- **Acceptance:** never shows a hidden design; no 404 links; hidden when there is nothing to show.

### B2. Free-shipping progress bar
- **Why:** nudges the bag total up.
- **Scope:** in `components/bag-view.tsx`. Threshold as a single config value (for example in `lib/site.ts`); the bar is hidden when it is unset.
- **Needs from owner:** whether to offer free shipping at all, and the threshold. Check against the flat US rate in `lib/square-checkout.ts` before promising anything.

### B3. Gift options
- **Why:** gifting fits the "places worth remembering" idea.
- **Options:** (a) a gift note field at checkout, passed through to the order email; (b) Square gift cards.
- **Scope for (a):** note field in the bag, carried in the checkout request (`lib/checkout.ts`, `lib/square-checkout.ts`) and shown in the owner order email in `app/api/square/webhook/route.ts`. Needs a length limit and escaping.
- **Needs from owner:** whether to do (a), (b) or both. (b) needs Square gift card setup and is a separate decision.

### B4. Back-in-stock and "notify me"
- **Why:** Exit 17, Beach Cruiser and Beach Chair are inactive on Etsy. People who want them have no way to say so.
- **Scope:** reuse the signup flow (`components/email-signup-form.tsx`, `app/(site)/actions.ts`) with a design tag, shown on the design page when it is hidden or unavailable. Hidden designs are not routable today, so decide whether the notify form lives on the collection page or a teaser.
- **Open question:** where the list is stored (Resend audience or segment, per `.agents/skills/resend`). Needs a decision before building.
- **Compliance:** consent wording and unsubscribe, per `email-best-practices`.

### B5. Branded buyer order confirmation email
- **Why:** today the owner gets a "New order:" email; the buyer gets only Square's receipt.
- **Scope:** React Email template sent from the existing webhook (`lib/square-webhook.ts`) via Resend, from the verified `weatheredthread.com` domain. Include items, shipping note and processing time. Skip refunded and stale payments as the owner email does.
- **Risks:** duplicate sends on webhook retries (use an idempotency key); non-US orders already get a `[NON-US]` flag on the owner email, so word the buyer email carefully.
- **Needs from owner:** approve the wording.

---

## C. Growth

### C1. New collections
- **Why:** the catalog and story pipeline already exist, so other shore towns are the largest growth lever.
- **Scope:** per collection, authored story content under `content/catalog/` and the registry drift check (`npm run check:catalog`). Out of scope per the PRD for the Nov release, so this needs its own planning pass.
- **Needs from owner:** places, designs, story copy, photos, Etsy listings.

### C2. Journal / place stories
- **Why:** search traffic and brand depth.
- **Scope:** new route plus content format. Decide whether it is MDX files in the repo or something else.
- **Needs from owner:** copy and cadence. Avoid starting it without a plan to keep it fresh.

### C3. Open Graph share images per design
- **Why:** links shared on Instagram, iMessage and Facebook should show the design.
- **Scope:** use the Next.js metadata image conventions (check the bundled docs) on `app/(site)/collections/[slug]/[motif]/page.tsx` and the shop routes. Use real synced photos; do not generate imagery.

### C4. Product structured data
- **Why:** lets search engines show price and availability.
- **Scope:** Product JSON-LD on product pages from catalog data, using the existing `lib/seo.ts`. Price and availability must match the synced catalog exactly; add a test beside `lib/seo.test.ts`.

### C5. Welcome email and discount
- **Why:** converts signups.
- **Scope:** welcome email on signup via Resend; discount only if the owner wants one (Square discount code or Etsy coupon).
- **Needs from owner:** whether to discount and the amount. Do not invent one.

### C6. Instagram feed strip
- **Why:** shows the brand is alive.
- **Scope:** embed or API pull. Third-party scripts affect performance and CSP; a static curated set of posts may be safer.
- **Needs from owner:** account and preferred approach.

---

## D. Operations

### D1. Owner status view
- **Why:** sync status, hidden designs and last sync time currently live in GitHub Actions emails and repo flags.
- **Scope:** a protected page or a script that prints the same info. Accounts are a PRD non-goal, so prefer a CLI or Vercel-protected route over a login system.

### D2. Refund and cancel handling
- **Why:** the webhook already skips refunded payments but does nothing else.
- **Scope:** decide what should happen on refund (notify owner, notify buyer). Needs the shipping and returns policy decision.

### D3. Custom analytics events
- **Why:** Vercel Analytics is installed, but there are no events for add-to-bag or checkout started, so there is no funnel.
- **Scope:** `track()` calls in `components/add-to-bag-bar.tsx` and the checkout action. Send no personal data. Check the installed `@vercel/analytics` docs for the current API.

---

## Suggested first batch

A1 + A2 + A3 (one "answers" story), B1, and B5. Small, mostly unblocked once the owner supplies copy, and they cut support questions and help repeat sales.

## Related docs

- `launch-checklist-2026-11.md` (open launch items, including photography)
- `prds/prd-weathered-thread-2026-11-20/prd.md` (non-goals and scope)
- `ux-designs/ux-weathered-thread-2026-09-14/DESIGN.md` and `EXPERIENCE.md` (visual and interaction rules)

---
title: 'Fix homepage email signup failing with a 500'
type: 'bugfix'
created: '2026-12-24'
status: 'done'
route: 'oneshot'
review_loop_iteration: 0
context: []
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Every submit of the homepage signup form fails with a 500. `app/(site)/actions.ts` is a `"use server"` file that exports a plain object (`initialSubscribeEmailState`), and Next.js rejects the whole module when the action runs. `next build` does not catch it, so it shipped, and the Resend segment has no contacts.

**Approach:** Export only the async action from the `"use server"` file, keep the form's starting state with the form, and add a test that fails if any `"use server"` file exports something other than an async function.

</frozen-after-approval>

## Implementation Notes

- `app/(site)/actions.ts` no longer exports the starting state; it now lives in `components/email-signup-form.tsx`.
- `lib/server-actions.test.ts` (added to `test:catalog`) failed on the old code and passes now.
- Error results return the typed email, because React 19 resets the form after every action and the visitor would otherwise lose it.
- Verified against `next start`: the invalid-email post returned 500 before and 200 with the message after. In Chrome, an error keeps the typed address and a honeypot success clears it. No contact was created, so the real Resend write is unverified here; the segment is readable with the local key.
- After deploy: sign up once on the live site and confirm the contact appears in the "Weathered Thread — Email Updates" segment.

## Review Triage Log

- [low → patch] Export guard missed files with a comment above the directive. Verified in the regex; now parsed.
- [low → patch] Guard rejects async arrows and re-exports that Next accepts. Verified; kept as the repo's one form, now stated in the comment and failure message.
- [low, rejected] Guard's own test omits enums, classes and re-exports. All fall through the same default-reject branch.
- [false] Guard misses `.js` action files. The repo has none in those folders.
- [medium → defer] No tests for `subscribeEmail` itself, and CI never runs the app. Predates this change.
- [low → patch] No recorded verification. Recorded above.
- [low, rejected] Outage period and alerting not recorded. Failed submits left no data to recover.
- [medium → patch] An error clears the typed email. Real once the action runs; fixed and checked in Chrome.
- [false] Error and success look the same. Deliberate frozen decision in `spec-1-5-homepage-email-signup.md`: no error color, copy only.
- [low → patch] New deferred entries lacked a heading and the PRD path. Added.

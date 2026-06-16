# GrowWell — Go-to-Market checklist

20 things to do before App Store launch, ranked by blocker-severity. Work top-down, one at a time.
Status: `[ ]` todo · `[~]` in progress · `[x]` done.

> Biggest single risk: the whole app has **never run on a physical device**. Item 1 unblocks the rest.

## Tier 1 — hard blockers (no ship without)
- [~] **1. Run on a physical iPhone.** Eyeball every screen on glass: contrast, spacing, tap targets, keyboard, scroll perf. Surfaces half the items below. *(User action — Expo Go.)*
- [ ] **2. Test IAP end-to-end in sandbox.** Buy, trial, restore, cancel, re-subscribe, lapse. Needs a dev/TestFlight build (not Expo Go).
- [ ] **3. App Store Connect setup.** Bundle ID, subscription product + pricing, Paid Apps Agreement active, tax/banking.
- [x] **4. Restore Purchases button + paywall disclosures.** Restore button, auto-renew disclosure, Terms + Privacy links, trial + price all already present. Fixed a 3.1.2 bug: the billing period vanished once the live product loaded (`displayPrice` is amount-only) — now always shows "<price> / month". *Still depends on: #6 (host the drafted legal pages + swap the placeholder URLs in `lib/legal.ts`) and #3 (App Store Connect product + 7-day trial config matching the paywall copy).*
- [ ] **5. Privacy nutrition label = "No data collected"** + age-rating questionnaire.
- [~] **6. Privacy Policy + Terms at public URLs.** Drafts audited as accurate (`docs/PRIVACY_POLICY.md`, `docs/TERMS.md`) and `[CONTACT EMAIL]` filled with support@growwell.app. *Left for you: fill DATE / DEVELOPER LEGAL NAME / JURISDICTION, host both at public URLs, swap the placeholders in `lib/legal.ts`.*
- [x] **7. Medical disclaimer at point of use** — targets panel + About already had one; added an inline "screening estimate, not a diagnosis" caveat under the BMI classification badge (most sensitive output), and a consult-a-paediatrician line to the Compare footer. Growth has its own footer note.

## Tier 2 — quality (ship-blocking in practice)
- [x] **8. Top-level ErrorBoundary** — already implemented at `app/_layout.tsx` (Expo Router `ErrorBoundary` export): calm recovery screen + "Try again", wraps the whole app incl. providers.
- [ ] **9. Backup/restore tested on device** — local-only = their data lives nowhere else.
- [x] **10. AsyncStorage schema versioning** — added `lib/migrations.ts`: a stamped `kidnutri_schema_version` + ordered migration runner, run at startup before any screen reads data. Zero migrations today (the framework is the safety net); existing installs adopt v1 without data loss. 5 tests.
- [ ] **11. First-run onboarding** — don't drop a fresh install into a blank dashboard.
- [ ] **12. Food list perf** — log-food renders the whole USDA DB via ScrollView+map; virtualize.
- [x] **13. Strip dead backend code + secrets** — removed dead `supabase/schema.sql` + `.env.example`, blanked `.env` (was shipping real Supabase creds), fixed stale Supabase docs in AGENTS/ROADMAP. Verified the built iOS bundle contains no Supabase URL/key.
- [ ] **14. IAP edge cases** — offline, ask-to-buy (kids), already-owned, promo-code unlock.

## Tier 3 — launch quality + growth
- [ ] **15. App icon + launch screen, final** — checked at every size on device.
- [ ] **16. Screenshots + description + keywords (ASO).**
- [ ] **17. Accessibility pass on device** — VoiceOver, Dynamic Type, contrast.
- [x] **18. In-app support/contact** — "Contact support" row in Settings opens a pre-filled email (subject + diagnostics footer: app version, platform) to `SUPPORT_EMAIL` in `lib/legal.ts`, with a no-mail-app fallback. Version footer now reads the real app version. *Set up the `support@growwell.app` mailbox (or change the address) before launch.*
- [ ] **19. TestFlight external beta with real parents.**
- [ ] **20. Marketing landing page** (doubles as privacy-policy host).

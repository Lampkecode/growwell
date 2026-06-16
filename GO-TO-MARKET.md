# GrowWell — Go-to-Market checklist

20 things to do before App Store launch, ranked by blocker-severity. Work top-down, one at a time.
Status: `[ ]` todo · `[~]` in progress · `[x]` done.

> Biggest single risk: the whole app has **never run on a physical device**. Item 1 unblocks the rest.
>
> 👉 **To execute the remaining (device + Apple/web) steps in order, follow [docs/LAUNCH-RUNBOOK.md](docs/LAUNCH-RUNBOOK.md).** This file is the status board; the runbook is the do-list.

## Tier 1 — hard blockers (no ship without)
- [~] **1. Run on a physical iPhone.** Eyeball every screen on glass: contrast, spacing, tap targets, keyboard, scroll perf. Surfaces half the items below. *(User action — Expo Go.)*
- [ ] **2. Test IAP end-to-end in sandbox.** Buy, trial, restore, cancel, re-subscribe, lapse. Needs a dev/TestFlight build (not Expo Go).
- [~] **3. App Store Connect setup.** Paid Applications Agreement **Active** ✅; DSA trader status done ✅; subscription `growwell_premium_monthly` created at **$9.99/mo + 7-day free trial** ✅. *Left: app privacy label + age rating + listing metadata (#5/#16), then attach the build.*
- [x] **4. Restore Purchases button + paywall disclosures.** Restore button, auto-renew disclosure, Terms + Privacy links, trial + price all already present. Fixed a 3.1.2 bug: the billing period vanished once the live product loaded (`displayPrice` is amount-only) — now always shows "<price> / month". *Still depends on: #6 (host the drafted legal pages + swap the placeholder URLs in `lib/legal.ts`) and #3 (App Store Connect product + 7-day trial config matching the paywall copy).*
- [~] **5. Privacy nutrition label = "No data collected"** + age-rating questionnaire. Answers drafted in `docs/STORE-LISTING.md` (Data Not Collected; 4+; the barcode-lookup nuance explained). *Left for you: enter them in App Store Connect.*
- [~] **6. Privacy Policy + Terms at public URLs.** Drafts audited as accurate; now also rendered as hostable pages (`site/privacy.html`, `site/terms.html`) ready to deploy with the landing page (#20). *Left for you: fill DATE / DEVELOPER LEGAL NAME / JURISDICTION, host the `site/` folder, and confirm `lib/legal.ts` points at the live `/privacy` + `/terms` URLs.*
- [x] **7. Medical disclaimer at point of use** — targets panel + About already had one; added an inline "screening estimate, not a diagnosis" caveat under the BMI classification badge (most sensitive output), and a consult-a-paediatrician line to the Compare footer. Growth has its own footer note.

## Tier 2 — quality (ship-blocking in practice)
- [x] **8. Top-level ErrorBoundary** — already implemented at `app/_layout.tsx` (Expo Router `ErrorBoundary` export): calm recovery screen + "Try again", wraps the whole app incl. providers.
- [ ] **9. Backup/restore tested on device** — local-only = their data lives nowhere else.
- [x] **10. AsyncStorage schema versioning** — added `lib/migrations.ts`: a stamped `kidnutri_schema_version` + ordered migration runner, run at startup before any screen reads data. Zero migrations today (the framework is the safety net); existing installs adopt v1 without data loss. 5 tests.
- [x] **11. First-run onboarding** — reviewed: a fresh install gets a full empty-state hero (value prop + "Add your first child" + example profiles + disclaimer), and a post-add welcome card explains what they get. Not a blank dashboard. A guided tour would be optional polish, not a blocker.
- [x] **12. Food list perf** — not needed. The bundled food DB is only **46 curated items** (not the full USDA database), so ScrollView+map is fine; virtualizing would add risk for no gain. (Custom foods append a handful more — still trivial.)
- [x] **13. Strip dead backend code + secrets** — removed dead `supabase/schema.sql` + `.env.example`, blanked `.env` (was shipping real Supabase creds), fixed stale Supabase docs in AGENTS/ROADMAP. Verified the built iOS bundle contains no Supabase URL/key.
- [~] **14. IAP edge cases** — audited the code: offline (cached fallback), already-owned/restore, promo-code unlock, and error-vs-cancel are all handled. *One gap to verify in sandbox (#2): the "purchasing" spinner only clears on delivery/error, so an **ask-to-buy deferred** approval could leave it spinning — fixing the purchase lifecycle safely needs the sandbox to test against.*

## Tier 3 — launch quality + growth
- [~] **15. App icon + launch screen, final** — `icon.png` verified **1024×1024, no alpha** (meets Apple's requirement; alpha gets auto-rejected); splash + adaptive-icon assets correctly formatted. *Left for you: confirm it looks right at every home-screen size on the device.*
- [~] **16. Screenshots + description + keywords (ASO).** Name, subtitle, promo text, full description, keywords, "what's new", category drafted in `docs/STORE-LISTING.md`. *Left for you: capture screenshots on the device (#1) and paste the copy into App Store Connect.*
- [ ] **17. Accessibility pass on device** — VoiceOver, Dynamic Type, contrast.
- [x] **18. In-app support/contact** — "Contact support" row in Settings opens a pre-filled email (subject + diagnostics footer: app version, platform) to `SUPPORT_EMAIL` in `lib/legal.ts`, with a no-mail-app fallback. Version footer now reads the real app version. *Set up the `growwell.app.help@gmail.com` mailbox (or change the address) before launch.*
- [ ] **19. TestFlight external beta with real parents.**
- [~] **20. Marketing landing page** (doubles as privacy-policy host). Built a static site in `site/`: landing page (`index.html`) + `privacy.html` + `terms.html` + shared dark theme, on-brand and no-tracking. *Left for you: fill the legal placeholders, drop in the real App Store link, and host it (point growwell.app at `site/`) — see `site/README.md`.*

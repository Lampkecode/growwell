# GrowWell — Launch Runbook

The single ordered checklist to get from here to live on the App Store. Work it
**top to bottom** — later steps depend on earlier ones. Everything the code/desk
side needed is done; this is the part that needs your phone and your Apple/web
accounts.

Each step says what to do and points at the artifact already prepared for it.

---

## Phase 0 — One-time accounts (do first; some take a day to activate)
- [ ] **Apple Developer Program** membership ($99/yr) — enroll at developer.apple.com if you haven't.
- [ ] In **App Store Connect → Agreements, Tax, and Banking**: accept the **Paid Apps Agreement** and fill tax + banking. *IAP silently fails until this is "Active" — do it early.*

## Phase 1 — See it on glass (catch issues before building)
- [ ] **Device walkthrough (#1)** — Expo Go → `exp://<your-LAN-IP>:8083` (ask me to restart the dev server if it's down). Walk every screen; tell me anything off and I'll fix it.
- [ ] **Backup/restore (#9)** — Settings → Back up data → save the file → "Remove all profiles" → Restore → confirm everything returns.
- [ ] **Accessibility (#17)** — turn on VoiceOver and large Dynamic Type for a minute; check labels read and nothing clips.

## Phase 2 — Fill in the content placeholders
- [x] **Legal docs** — filled: William Lampke · North Carolina, USA · dated June 16, 2026 (in `site/privacy.html`, `site/terms.html`, and the source docs). Re-deploy `site/` to Netlify to push them live.
- [ ] **Landing page** — in `site/index.html`, replace the two `href="#"` download buttons with the real App Store URL once you have it (come back to this after Phase 4).
- [ ] **Support mailbox (#18)** — make sure `growwell.app.help@gmail.com` actually receives mail (or change the address in `lib/legal.ts` + the docs).

## Phase 3 — Host the website (covers #6 + #20)
- [ ] Deploy the `site/` folder (Netlify / Cloudflare Pages / Vercel — all free for static). See `site/README.md`.
- [ ] Point **growwell.app** at it.
- [ ] Confirm `https://growwell.app/privacy` and `/terms` both load.
- [ ] Make sure those exact URLs match `lib/legal.ts` (`PRIVACY_URL`, `TERMS_URL`). If your host serves `.html`, either enable pretty URLs or update `lib/legal.ts` to the `.html` form.

## Phase 4 — App Store Connect setup (#3)
- [ ] **Create the app record** — ASC → Apps → + → New App. Platform iOS, bundle ID **`com.lampkecode.kidnutri`**, name **GrowWell** (from `docs/STORE-LISTING.md`).
- [ ] **Create the subscription** — Features → Subscriptions → new group → product **`growwell_premium_monthly`**, duration **1 month**, price **$9.99**, and add a **7-day free introductory offer**. *(The paywall copy says "7 days free, then $9.99 / month" — keep them matching.)*
- [ ] **Localize** the subscription display name + description (parents see these in the system purchase sheet).

## Phase 5 — App metadata (#5, #15, #16)
- [ ] **App privacy** → answer **Data Not Collected** (walkthrough in `docs/STORE-LISTING.md`).
- [ ] **Age rating** → **4+**, "None" to all content questions; do **not** enable "Made for Kids".
- [ ] **Listing** → paste name, subtitle, promotional text, description, keywords, category from `docs/STORE-LISTING.md`. Add Support URL, Marketing URL (growwell.app), Privacy Policy URL (/privacy).
- [ ] **App icon (#15)** — 1024×1024 already correct (`assets/icon.png`). Confirm it looks right on the home screen during Phase 6.
- [ ] **Screenshots (#16)** — capture on the device in Phase 6 (you need 6.7" and 6.5"/6.1" sizes; the iPhone simulator or a real device both work).

## Phase 6 — Build & install a real build (needed for IAP)
> IAP does **not** work in Expo Go — you need a real build. EAS builds in the cloud (no Mac required). The CLI package is `eas-cli`.
- [ ] **Log in** — `npx eas-cli@latest login`
- [ ] **Dev build** (to test IAP in sandbox) — `npx eas-cli@latest build --profile development --platform ios`, install it on your device, run `npx expo start --dev-client`.
- [ ] Confirm the app icon + launch screen look right at every size (#15).

## Phase 7 — Test the money path in sandbox (#2, #14)
- [ ] ASC → Users and Access → **Sandbox** → create a sandbox tester; sign into it on the device (Settings → App Store → Sandbox Account).
- [ ] In the dev build, verify each: **start trial → purchase**, **restore purchases**, **cancel**, **re-subscribe**, **already-subscribed launch**, and the **promo "Have a code?"** unlock.
- [ ] **Ask-to-buy (#14 flag)** — with a sandbox "child" approval flow, confirm the paywall's "Start trial" button doesn't get stuck spinning on a *deferred* approval. If it does, tell me and I'll fix the purchase lifecycle now that there's a way to test it.
- [ ] Confirm the paywall shows the **store price** ($9.99), not the fallback.

## Phase 8 — TestFlight beta (#19)
- [ ] **Production build + submit** — `npx eas-cli@latest build --profile production --platform ios` then `npx eas-cli@latest submit --platform ios` (uploads to App Store Connect / TestFlight).
- [ ] Add **external testers** (5–10 real parents). Collect feedback; fix anything blocking. This also warms up App Review.

## Phase 9 — Submit for review & release
- [ ] Attach the build to the app version, double-check metadata + screenshots + privacy + the subscription is "Ready to Submit".
- [ ] **Submit for Review.** In review notes, mention: local-only app, the demo path (promo code unlocks for the reviewer if a sandbox account is awkward), and that the only network call is an anonymous barcode lookup.
- [ ] On approval, **release** (manually or automatically). Then put the App Store link back into `site/index.html` (Phase 2) and redeploy.

---

### Quick reference — the artifacts already prepared for you
- `docs/STORE-LISTING.md` — all App Store text + privacy-label + age-rating answers.
- `site/` — landing page + privacy.html + terms.html (host this).
- `docs/PRIVACY_POLICY.md` / `docs/TERMS.md` — source docs.
- `docs/SUBSCRIPTION_SETUP.md` — deeper IAP/ASC setup notes + test matrix.
- `GO-TO-MARKET.md` — the status board (what's done vs. pending).
- `lib/legal.ts` — the two legal URLs the app links to.

### Order that matters most
Phase 0 (agreements active) and Phase 3 (legal URLs live) gate App Review. The
$9.99 + 7-day-trial product (Phase 4) must match the paywall copy. Everything
else can flex.

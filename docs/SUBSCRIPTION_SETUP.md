# GrowWell Premium — store & build setup

The app is **fully premium**: a single auto-renewable subscription with a **7-day free trial** unlocks everything. This doc covers the parts that live **outside the code** — without them the paywall renders but no purchase can complete.

Product ID (same string on both stores), defined in [lib/subscription.ts](../lib/subscription.ts):

```
growwell_premium_monthly
```

---

## 0. Prerequisites
- Apple Developer Program membership ($99/yr) + App Store Connect access.
- Google Play Developer account ($25 one-time) + Play Console access.
- An **EAS account** (`npx eas login`). IAP purchases need a real build — **Expo Go can't run the purchase flow** (it's lazy-loaded only in real builds). Note: Expo Go still opens the app fine for general dev; the premium gate is bypassed there (`storeAvailable === false`), so you'll see the full app, not the paywall.

## 1. Build a dev client (required to test purchases)
IAP modules are native; the simulator/emulator can't complete real purchases.

```bash
npx expo prebuild                       # generates native projects
npx eas build --profile development --platform ios      # physical device
npx eas build --profile development --platform android
```
Install the resulting build on a **physical device**, then `npx expo start --dev-client`.

## 2. App Store Connect (iOS)
1. Create the app (bundle id `com.lampkecode.kidnutri`).
2. **Agreements, Tax, and Banking** → accept the Paid Apps agreement (purchases fail until this is active).
3. **Subscriptions** → create a **Subscription Group** (e.g. "GrowWell Premium").
4. Add a subscription:
   - Product ID: `growwell_premium_monthly`
   - Duration: 1 month, set price.
   - **Introductory Offer** → Free trial, 7 days, new subscribers.
   - Add a localized display name + description + review screenshot.
5. **Sandbox tester:** Users and Access → Sandbox → add a test Apple ID. On the device, sign in with it under Settings → App Store → Sandbox Account (or when prompted at purchase).

## 3. Google Play Console (Android)
1. Create the app (package `com.lampkecode.kidnutri`); upload at least one build to **Internal testing**.
2. **Monetize → Subscriptions** → create subscription `growwell_premium_monthly`:
   - Add a **base plan** (monthly, auto-renewing, set price).
   - Add an **offer** on that base plan → **Free trial**, 7 days.
   - Activate the base plan + offer.
3. **License testing:** Play Console → Setup → License testing → add tester Google accounts (they get test purchases, no real charge).
4. Testers must join the internal test track (opt-in link) and use a device signed in with a licensed account.

## 4. Legal (Apple will reject without these)
Host and link real pages, then update the two URLs in [components/Paywall.tsx](../components/Paywall.tsx):
- `TERMS_URL` — Terms of Use / EULA (Apple's standard EULA is acceptable).
- `PRIVACY_URL` — Privacy Policy.

The paywall already shows the required auto-renew disclosure and a **Restore purchases** button.

## 5. Test matrix (on a physical device, dev client)
- [ ] Fresh install → paywall appears, price shows the store value (not the `$4.99` fallback).
- [ ] Start trial → purchase sheet → completes → app unlocks; toast "Welcome to GrowWell Premium".
- [ ] Kill & relaunch → still unlocked (entitlement cached + re-verified).
- [ ] Delete & reinstall → **Restore purchases** unlocks without paying again.
- [ ] Settings → Subscription shows "Premium · Active" and **Manage subscription** opens the system sheet.
- [ ] Let a sandbox subscription lapse (iOS sandbox renews fast) → app re-locks to the paywall.

## 6. Notes / limitations (v1)
- **Entitlement is local**, sourced from the store via `getActiveSubscriptions`. No backend/server receipt validation — acceptable for v1, weaker against tampering on jailbroken/rooted devices.
- Entitlement is tied to the **Apple ID / Google account**, not the Supabase login. Supabase auth is currently not enforced and is independent of premium status.
- To harden later: add server-side receipt validation + sync entitlement to Supabase via store server notifications.

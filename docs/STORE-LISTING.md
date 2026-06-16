# GrowWell — App Store listing copy

Paste-ready metadata for App Store Connect (go-to-market #16) plus the privacy
nutrition-label and age-rating answers (#5). Everything here matches what the
app actually does — local-only, evidence-based, not medical advice. Tweak the
voice to taste, but keep the claims honest (App Review checks them).

---

## App name (max 30 chars)
`GrowWell: Child Nutrition` — 25

Alternates: `GrowWell — Kids Nutrition` (25) · `GrowWell` (8)

## Subtitle (max 30 chars)
`Daily targets & growth, offline` — 31 → trim to:
`Daily nutrition & growth` — 24

Alternates: `Toddler nutrition & growth` (26) · `Feeding & growth, on-device` (27)

## Promotional text (max 170 chars — updatable any time)
Track your child's nutrition and growth with targets based on official
guidance — food logging, growth percentiles, and meal ideas. All on your
device, no account.

---

## Description (max 4000 chars)

GrowWell helps parents feed their children well and watch them grow — with
daily nutrition targets, food logging, growth percentiles, and meal ideas in
one calm, private app. Everything lives on your device: no account, no servers,
no ads, no tracking.

WHY PARENTS LIKE IT
• Targets you can trust — based on the National Academies' Dietary Reference
  Intakes, the Dietary Guidelines for Americans, and CDC growth charts, tailored
  to each child's age, sex, weight, and activity level.
• Genuinely private — your children's data never leaves your phone. There's no
  account to make and nothing is uploaded.
• Built for real days — quick logging, "same as yesterday," and meal ideas based
  on what's already been eaten.

WHAT'S INSIDE
• Daily nutrition targets — calories, protein, fat, carbs, fiber, water,
  calcium, iron, vitamins A/C/D, zinc, potassium, plus daily limits for
  saturated fat, added sugars, and sodium. Tap any nutrient to learn what it does.
• Food logging — log from a built-in food list or add your own; calorie and
  protein progress with an at-a-glance pace for the time of day.
• Barcode scanning — point the camera at a packaged food to look it up (via Open
  Food Facts) and log it. The camera only reads the barcode.
• Growth tracking — record weight and height over time and see weight-, height-,
  and BMI-for-age percentiles drawn against CDC reference bands, with plain-
  language trends.
• Added-sugar awareness — a simple daily tally against the recommended limit,
  with a clear "avoid entirely" reminder for under-2s.
• Meal ideas & planner — an age-appropriate sample day, a weekly planner, and
  "what to make next" based on today's logging — turn a week into a shopping list.
• Shopping list — auto-sorted by aisle, with quantities and check-off.
• Reminders — optional local nudges for water, vitamin D, meals, and weigh-ins.
• Compare & learn — see every child's targets side by side, and read trusted
  public-health guidance (NHS, CDC, AAP, WHO, NIH, USDA).

PRIVATE BY DESIGN
No account. No backend. No analytics. No advertising. Your data stays on your
device, and you can back it up to a file or share a plain-text summary with your
paediatrician whenever you choose.

A NOTE ON ACCURACY
GrowWell's figures are population estimates for general guidance — not medical
advice, and not a diagnosis. Every child is different; always consult your
paediatrician or a registered dietitian about your child's diet, growth, or any
health concern.

SUBSCRIPTION
GrowWell is an auto-renewing subscription with a free trial. Cancel anytime in
your App Store settings before the trial ends and you won't be charged.

---

## Keywords (max 100 chars, comma-separated, NO spaces)
`toddler,nutrition,baby,child,kids,feeding,growth,percentile,meals,weaning,food,calories,diet,health`

(98 chars. Don't repeat words already in the name/subtitle — Apple indexes those
separately.)

## What's New (first release)
First release of GrowWell — daily nutrition targets, food logging, growth
percentiles, meal ideas, and a shopping list, all on your device.

---

## URLs (hosted on GitHub Pages from `site/`)
- Support URL: `https://lampkecode.github.io/kidnutri/support.html`
- Marketing URL: `https://lampkecode.github.io/kidnutri/`
- Privacy Policy URL: `https://lampkecode.github.io/kidnutri/privacy.html`

*(These resolve once GitHub Pages is enabled — repo Settings → Pages → Source → GitHub Actions. If you later add a `growwell.app` custom domain, update these + `lib/legal.ts`.)*

---

## Privacy nutrition label (App Store Connect → App Privacy)  — go-to-market #5

Answer: **Data Not Collected.**

Walkthrough of the questionnaire:
- "Do you or your third-party partners collect data from this app?" → **No.**
  - The app has no backend and no analytics. Nothing the user enters leaves the
    device.
  - Barcode scanning sends only the **barcode number** to Open Food Facts to look
    up a product; it is not linked to the user or any identifier, and no personal
    data is sent. This does not constitute "data collection" by your app, but if
    you prefer to be conservative you may disclose it under "Diagnostics → no" and
    note it in the privacy policy (already covered there).
  - Purchases are handled entirely by Apple; you receive no payment data.

If App Review asks, the one-line truth: *GrowWell stores everything locally and
operates no servers; the only network call is an anonymous barcode lookup the
user initiates.*

## Age rating
**4+** — no objectionable content. In the questionnaire, answer "None" to all
content categories (violence, mature themes, etc.). It is a parenting/health
utility, not a kids-category app (the user is the parent), so do not enable
"Made for Kids."

## Category
Primary: **Health & Fitness** (or **Medical** if you prefer; Health & Fitness
tends to fit a tracking app better and draws less review scrutiny than Medical).
Secondary: **Lifestyle**.

# GrowWell — Feature deepening ideas

Improvements to the features GrowWell *already has* — making each more useful,
more accurate, or more pleasant — rather than new pillars. Grounded in the
current code (local-only, AsyncStorage, CDC LMS growth math, a 46-item food DB,
per-day intake keying). Ranked by value-for-effort.

Effort: **S** ≈ hours · **M** ≈ a day or two · **L** ≈ several days.

---

## Tier 1 — highest value, do first

### 1. Per-meal food logging (breakfast / lunch / dinner / snack)  · M
Today intake is one flat daily list. Parents think in *meals*. Tag each logged
entry with a meal slot and group the day's log + the "Today" card by meal.
- **Why:** matches how people actually feed kids; makes "what to make next" and
  "same as yesterday" far smarter; better at-a-glance day.
- **Touches:** `lib/intake.ts` (add `meal` to the entry), `log-food`, the hub
  Today card, `mealRecommend`.

### 2. Weekly view / rolling averages  · M  ✅ DONE
Kids don't eat balanced every single day — a daily-only view over-reports
"failure." Add a 7-day rolling average for calories + key nutrients, and a small
weekly strip on the hub.
- **Why:** more honest, less guilt-inducing, more clinically sensible (intake is
  judged over days, not one day); a genuinely differentiating view.
- **Touches:** new `lib/weeklyIntake.ts` (read last 7 day-keys), a hub card.

### 3. WHO growth standards for 0–24 months  · M  ✅ DONE
The app uses **CDC** LMS for all ages. The CDC itself recommends the **WHO**
growth standards for children **under 2**. Switch the source to WHO for 0–24mo
(then CDC for 2–20yr).
- **Why:** real clinical correctness + credibility for a health app — and it's
  the single most defensible accuracy upgrade. Reviewers/paediatricians notice.
- **Touches:** generate WHO LMS data (mirror `data/growthLms.ts`), a source
  switch in `lib/growthStandards.ts` keyed on age. Update the in-app "compared
  with CDC charts" copy to "WHO (under 2) / CDC".

### 4. Expand the food database  · M (data)  ✅ DONE (46 → 73)
Only **46 foods** ship today — the main limiter on logging usefulness. Grow the
curated USDA set to a few hundred common kid foods (re-run `scripts/build-food-db.mjs`
with more FDC ids), keeping the per-aisle categories.
- **Why:** every other food feature gets better the moment search finds what the
  child actually ate.
- **Touches:** the build script + `data/foodNutrition.ts` (auto-generated).

---

## Tier 2 — strong

### 5. Head-circumference tracking  · M
A standard paediatric growth metric (esp. under 3), currently missing — only
weight/height/BMI. Add it to measurements + a fourth growth chart.
- **Touches:** `Measurement` type, log-measurement form, growth chart selector,
  HC-for-age LMS data (WHO/CDC).

### 6. Growth velocity + percentile-crossing insight  · S–M
Beyond the current up/down trend chip: show **kg/month** velocity and flag when a
child **crosses a major percentile band** (e.g. drops from ~50th to ~15th) — the
thing paediatricians actually watch for.
- **Touches:** `lib/overview.ts` / a new `lib/growthVelocity.ts`; surface on the
  growth screen + overview alerts.

### 7. Edit a logged measurement  · S
You can add and remove measurements but not **edit** one (a typo'd weight means
delete + re-add). Add an edit path.
- **Touches:** `log-measurement` (accept an edit id), `lib/storage.ts`.

### 8. Save / favourite meals + copy a planner day  · S–M
Let parents star a meal idea and reuse it, and **copy one planner day onto
another** (most weeks repeat). Small effort, big day-to-day time save.
- **Touches:** `lib/mealPlanner.ts`, planner UI, a favourites store.

---

## Tier 3 — nice, lower urgency

### 9. Export a growth chart / summary as PDF for the paediatrician  · M
Today you can share a *text* summary. A one-tap **PDF of the growth chart +
percentiles** is what's actually useful at an appointment (`expo-print`).
- **Touches:** new export module, a button on the growth screen.

### 10. Smarter reminders (skip if already done) + snooze  · M
A water/meal reminder that fires even after you've logged is noise. Make
reminders **conditional** (skip if the day's already logged) and add **snooze**.
- **Touches:** `lib/reminders.ts` scheduling logic.

### 11. Water tracking history / streak  · S
The water tally resets daily with no memory. A small **streak / 7-day history**
makes it feel rewarding and worth returning to.
- **Touches:** `lib/water.ts` (it's already day-keyed — just read back), a strip
  on the hub.

### 12. Premium via Offer Codes (replaces the in-app comp code)  · S
The in-app "Have a code?" unlock is a non-IAP path that risks **Apple Guideline
3.1.1**. Apple's blessed mechanism is **Offer Codes** (App Store Connect). Move
free/gift access there and drop the bundled code.
- **Why:** removes a real rejection risk and is the "correct" way to gift access.
- **Touches:** remove `lib/compAccess.ts` usage from the paywall; configure Offer
  Codes in ASC.

---

## Recommended first slice (if picking ~3)
**#1 per-meal logging**, **#2 weekly view**, and **#3 WHO under-2 charts** — they
hit the two most-used features (logging, growth) plus the strongest credibility
upgrade, and all stay fully local. **#4 (more foods)** is the cheapest multiplier
on top.

## Out of scope on purpose
Anything that breaks the local-only promise — cloud sync, accounts, social,
analytics. If sync is ever wanted it should be **opt-in** and built fresh, not
required (see ROADMAP §6).

# GrowWell 🥦

A mobile app that helps you track and support your family's nutrition and growth — daily
nutrition targets, food logging, growth percentiles, meal ideas, and a shopping list, all in one
place. Add a profile of **any age** (children, teens, adults, and seniors); targets and growth
references adjust accordingly. Everything runs **on your device**: no account, no servers, no
analytics, no ads.

Built with **React Native (Expo SDK 54)** and **TypeScript**, with a dark "Garden after dark"
interface (Bricolage Grotesque display + Hanken Grotesk body).

> ⚠️ GrowWell's figures are population estimates for general guidance. Always consult a
> paediatrician for personalised advice.

<p>
  <img src="screenshots-store/1-home.png" width="200">
  <img src="screenshots-store/2-nutrition.png" width="200">
  <img src="screenshots-store/3-growth.png" width="200">
  <img src="screenshots-store/4-log.png" width="200">
</p>

## How I built this with Claude Code

GrowWell is 19 screens, 385 commits and 380+ automated tests, built by directing
Claude Code over about three and a half weeks in June and July 2026.

- **A rulebook for the AI.** The repo's [CLAUDE.md](CLAUDE.md) tells Claude how to work here:
  run type checks, tests and a build before every commit; one feature per commit; never
  hard-code colours.
- **Accuracy rules for health data.** Claude is never allowed to invent medical numbers.
  Every nutrition target comes from the National Academies, NIH or Dietary Guidelines, and
  growth percentiles come from the official WHO and CDC tables.
- **Tests that guard the data, not just the code.** Content-integrity tests check the bundled
  food, meal and article data, so a bad value can't ship quietly.
- **Self-maintaining demo data.** A standing rule makes Claude update the example family
  whenever a feature changes. That data doubles as the App Store screenshots and as a
  manual smoke test.
- **A custom AI subagent.** I wrote a marketing and app-store specialist agent
  ([.claude/agents/marketbot.md](.claude/agents/marketbot.md)) for launch copy and keywords.
- **Privacy by design.** Everything stays on the device: no accounts, servers, analytics or ads.

---

## Features

### 👶 Profiles (any age)
Manage one or several profiles at once — grouped by life stage (kids · adults · seniors).
- Add / edit / remove a profile: name, date of birth, sex, weight, optional height, activity level,
  allergies, and an optional photo. A **default activity level** preset speeds up adding new ones.
- **Home dashboard** — each profile is a tile with a colour-coded avatar, a weight sparkline, the
  current **weight-for-age percentile**, a **trend chip** (rising / steady / easing), and a
  **today glance**: calories vs target, protein, and water — with a one-tap **Log** shortcut and a
  **tap-to-add a cup of water** right on the card.
- **"Growing well" hero** — an interactive summary of everyone on the percentile scale (or a single
  profile's trajectory over time), with an orchestrated growth-line reveal. Tap a point for a detail
  callout; tap it to open that profile's full growth chart.
- A **Tip of the day** card and a gentle **back-up reminder** when your data hasn't been saved in a
  while. Long-press a card for quick edit / remove. First time? Tap **Add example profiles** to
  explore instantly.

### 🎯 Daily nutrition targets
Personalised, evidence-based targets for each child.
- Calories, protein, fat, carbs, fiber, water, calcium, iron, vitamins A / C / D, zinc, potassium —
  plus daily **limits** for saturated fat, added sugars, and sodium.
- Tailored to **age × sex × activity level**; protein is scaled to body weight (g/kg); under-3s use a
  weight-based energy equation.
- Tap any nutrient to **learn what it does**, and see an age-specific **focus nutrient** and a
  **tip of the day** — shuffle to another, or browse every tip for that age.

### 🍽️ Food logging & daily progress
Log what your child eats and watch the day fill in.
- Log from a built-in **USDA food database** — search, or browse by aisle (produce, protein, dairy,
  grains…).
- **Calorie + protein progress bars** and an at-a-glance **pace badge** (behind / on pace / ahead /
  over, based on the time of day).
- **Quick-add** a horizontal shelf of recently logged foods; **"same as yesterday"** copies a full
  day in one tap.
- Each logged item shows its own **calorie contribution**.
- **Custom foods** — add your own by hand (name + calories + optional protein).
- **Added-sugar tracker** — a quick daily tally (teaspoons / grams) against the age-based limit,
  since packaged sugar figures aren't in the food database.
- **Food history** — browse past days, each with its calories vs target and an expandable food list,
  topped by a summary of days logged and average kcal/day, plus a **weekly calorie view** that rolls
  the days up into per-week averages.

### 📷 Barcode scanning
- Point the camera at a packaged food's barcode → it's looked up in **Open Food Facts** → a confirm
  card shows the name, nutrition chips (fat / carbs / fibre / sodium) and a **servings stepper** →
  logs it as a custom food. The camera only reads the barcode; nothing is recorded or uploaded.

### 📈 Growth tracking
Track how your child grows over time, against the official charts.
- Log **dated weight** (and optional height) measurements.
- Charts for **weight / height / BMI** over time, drawn against **percentile reference bands** —
  **WHO** standards for ages 0–24 months, **CDC** charts thereafter; tap any point for its value.
- **Weight-for-age, height-for-age, BMI-for-age percentiles** and a BMI classification
  (e.g. "Healthy weight").
- **Weight goal** — an age-based **typical healthy weight range** for reference, plus an optional
  parent-set **target weight** (with progress bar and a dashed goal line on the weight chart),
  framed as paediatrician-guided.
- Plain-language **trend interpretation**, and per-reading **change chips** (+0.4 kg since last
  reading) in the history list.

### 🍴 Meal ideas, weekly planner & "what to make next"
- An age-banded **sample day** of meals (breakfast / lunch / dinner / snacks) with a portion guide;
  swap any slot or shuffle the whole day, and **like / hide** meals to tune suggestions.
- A **weekly meal planner** — tap age-appropriate foods onto each day, **add a whole meal** from the
  library (its ingredients drop in), **fill a balanced day** or the **whole week** in one tap, and
  **clear a day or the week**; then turn it all into a shopping list.
- **"What to make next?"** — meal suggestions based on what's already been logged today; log a whole
  meal in one tap.

### 🛒 Shopping list
- Auto-categorised by aisle; add items (the category is detected for you); **quantity steppers**;
  **check items off** with a live progress %; a **"frequently added"** staples strip; **generate
  ingredients** from the meal suggestions; **copy or share** the list.

### 💧 Water tracking
- A daily cups-of-water tally toward the hydration target (with an optional **custom per-profile
  goal**), shown as a segmented bar, plus a **this-week 7-day strip** and a **current + best
  streak**.

### 🔔 Reminders
- Optional local notifications: **water, an afternoon water top-up, vitamin D, meal times, an
  evening wind-down, a weekly review, and a monthly weigh-in** — each configurable, with copy that
  rotates so it doesn't feel canned. A **Pause all** master switch silences them without losing your
  choices, a summary shows what's on and what's next, and **"Send a test reminder"** confirms they
  reach your device.

### ↔️ Compare
- See every profile **side by side** — growth (weight, height, BMI, percentile), **daily targets**,
  **daily limits** (saturated fat / added sugar / sodium), and **what's logged today** (calories +
  water). The highest / lowest in each row is tinted; tap a column to open that profile, or **share**
  the comparison as text.

### 📚 Learn
- Curated, hand-vetted links to trusted public-health guidance (**NHS, CDC, AAP, WHO, NIH, USDA**) for
  every age — including an **Adults & seniors** shelf — grouped by topic with quick filter chips.

### 💎 Premium
- GrowWell is offered as an **auto-renewing subscription with a 7-day free trial** — **monthly or
  annual** — handled entirely by the **App Store / Google Play**. A paywall gates the app; a promo
  code can unlock it.

### 🔒 Privacy & data — local-only
- Everything is stored **on your device**. No account, no backend, no analytics, no advertising.
- **Back up / restore** all your data to a file (it remembers when you last backed up and what the
  backup holds, and nudges you when it's stale), and **share a plain-text summary** of a profile's
  targets (e.g. with a paediatrician). Deleting the app removes its data.

### 🎨 Design
- A dark **"Garden after dark"** theme (Spotify / Discord-inspired): a deep green-ink field, a single
  **coral spark** per screen, and **mint** growth data, with the **Bricolage Grotesque** display face
  over **Hanken Grotesk** body. A unified "now-playing" hero across the main screens, ruler-tick
  section eyebrows, an orchestrated growth-line reveal, tabular-aligned figures, and shimmer loaders.
  Respects reduced-motion and your device's units.

---

## Nutrition data sources

Targets are based on authoritative public guidance — not arbitrary values:

- **Micro- & macronutrients** — [National Academies Dietary Reference Intakes (DRI)](https://www.ncbi.nlm.nih.gov/books/NBK545442/)
  and the [NIH Office of Dietary Supplements](https://ods.od.nih.gov/HealthInformation/nutrientrecommendations.aspx)
- **Calorie needs** — [Dietary Guidelines for Americans 2020–2025](https://www.dietaryguidelines.gov)
  Estimated Energy Requirements, by age × sex × activity level
- **Infants / toddlers (<3 yr)** — IOM Estimated Energy Requirement equation (weight-based)
- **Daily limits** — saturated fat & added sugars at <10% of calories; sodium per the 2019 Chronic
  Disease Risk Reduction values
- **Growth percentiles** — [WHO Child Growth Standards](https://www.who.int/tools/child-growth-standards)
  (0–24 months) and [CDC growth charts](https://www.cdc.gov/growthcharts/) (2–20 years)
- **Packaged-food lookup** — [Open Food Facts](https://world.openfoodfacts.org) (barcode scanning) ·
  built-in foods from [USDA FoodData Central](https://fdc.nal.usda.gov)

See the in-app **About & Sources** screen, or [ROADMAP.md](ROADMAP.md) for planned improvements.

---

## Getting started

### Prerequisites
- [Node.js](https://nodejs.org/) (LTS)
- The **Expo Go** app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) /
  [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### Install & run
```bash
npm install
npx expo start
```
Scan the QR code with Expo Go (iOS: Camera app; Android: scan inside Expo Go).

No environment variables or backend are required — GrowWell runs entirely on-device.

### Checks
```bash
npx tsc --noEmit                 # type-check
npm test                         # unit tests (pure helpers + content integrity)
npx expo export --platform ios   # verify the bundle builds
```

---

## Project structure

```
app/                          Expo Router screens (file-based routing)
  index.tsx                   Home — dashboard of child tiles + "Growing well" hero
  add-child.tsx               Add a child (form)
  edit-child/[id].tsx         Edit a child
  nutrition/[id].tsx          Child hub — Today, growth status, focus, suggested foods, recos
  log-food/[id].tsx           Food logging (search, quick-add, custom foods)
  scan-food/[id].tsx          Barcode scanner + confirm card
  food-history/[id].tsx       Multi-day food history
  growth/[id].tsx             Growth charts (weight/height/BMI) + history
  log-measurement/[id].tsx    Log a dated measurement
  meal-plan/[id].tsx          Sample day of meals
  planner/[id].tsx            Weekly meal planner → shopping list
  shopping/[id].tsx           Shopping list
  compare.tsx                 Side-by-side targets across children
  learn.tsx                   Trusted reading
  custom-foods.tsx            Manage custom foods
  settings.tsx                Units, default activity, reminders, data & backup, subscription, support
  about.tsx                   About, FAQ & data sources
components/                   ChildCard, GrowthCurveHero (interactive hero), GrowthLineChart,
                              NutrientProgress, WaterTracker, ChildNavBar, Collapsible, Paywall,
                              ScreenHero, Card, Skeleton, Display, Segmented, Fab, …
data/                         foodNutrition.ts (USDA foods), mealTemplates.ts, mealPlans.ts,
                              articles.ts, allergens.ts
lib/                          nutrition.ts (target calculator), growthStandards.ts (CDC percentiles),
                              intake.ts / intakeTotals.ts (food logging), openFoodFacts.ts (barcode),
                              shopping.ts, mealPlanner.ts, reminders.ts, customFoods.ts, water.ts,
                              storage.ts, settings.ts, theme.ts, utils.ts, …
types/index.ts               Shared TypeScript types
```

Pure helpers in `lib/` are unit-tested in co-located `*.test.ts` files, with content-integrity
tests guarding the bundled food / meal / article data.

---

## Tech stack

| Layer          | Technology                                  |
| -------------- | ------------------------------------------- |
| Framework      | Expo (SDK 54) + React Native                |
| Language       | TypeScript                                  |
| Navigation     | Expo Router (file-based)                     |
| Local storage  | AsyncStorage (on-device, no backend)         |
| Charts / UI    | react-native-svg, expo-linear-gradient       |
| Barcode        | expo-camera + Open Food Facts API            |
| Notifications  | expo-notifications (local reminders)         |
| Subscriptions  | react-native-iap (App Store / Google Play)   |
| Testing        | Jest (jest-expo)                             |

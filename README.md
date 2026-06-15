# GrowWell 🥦

A mobile app that helps parents look up daily nutrition targets for their children. Enter a child's name, date of birth, sex, weight, and activity level, and the app calculates personalised daily targets for calories, protein, fat, carbohydrates, calcium, iron, vitamin D, and fiber.

Built with **React Native (Expo)** and **TypeScript**.

## Features

- 👶 Add, edit, and remove multiple child profiles (long-press a card for quick actions)
- 📊 Daily targets for calories, protein, fat, carbs, fiber, water, calcium,
  iron, vitamins A/C/D, zinc, potassium, plus daily limits for saturated fat,
  added sugars, and sodium
- 🎯 Tailored to age, sex, and activity level; protein scaled to body weight
- ↔️ Compare profiles side by side; weights shown in your preferred unit
- 🍽️ **Food logging & daily progress** — log foods (USDA data) and watch progress bars fill toward each target
- 📈 **Growth tracking** — log weight/height over time with a trend chart and history
- 📊 **Growth percentiles** — weight/height/BMI-for-age vs CDC growth charts, with weight-status category
- 🗓️ **Weekly meal planner** with an auto shopping list · 🔔 optional **reminders**
- 💾 **Backup & restore** to a file
- 📏 Optional height with **BMI** display
- 🍎 Age-appropriate **suggested foods** (nutrient-tagged, allergy-filtered) and a **sample day** of meals
- 💧 **Daily hydration tracker** toward the water target
- 🔗 **Share summary** of targets (e.g. to a paediatrician)
- 💡 Tap any nutrient to learn what it does; age-specific parenting **tips**
- ⚙️ **Settings** — default units, profile sorting, data management · ℹ️ **About & Sources**
- 📅 Native date picker · ⚖️ kg/lbs · 📐 cm/in · 🎨 colour-coded profiles
- 💾 Saved locally (no account); try **Add example profiles** to explore instantly

## Nutrition data sources

Targets are based on authoritative public guidance — not arbitrary values:

- **Micronutrients & macronutrients** — [National Academies Dietary Reference Intakes (DRI)](https://www.ncbi.nlm.nih.gov/books/NBK545442/) and the [NIH Office of Dietary Supplements](https://ods.od.nih.gov/HealthInformation/nutrientrecommendations.aspx)
- **Calorie needs** — [Dietary Guidelines for Americans 2020–2025](https://www.dietaryguidelines.gov) Estimated Energy Requirements, by age × sex × activity level
- **Infants/toddlers (<3 yr)** — IOM Estimated Energy Requirement equation (weight-based)
- **Daily limits** — saturated fat & added sugars at <10% of calories (Dietary Guidelines); sodium per the 2019 Chronic Disease Risk Reduction values

See the in-app **About & Sources** screen, or [ROADMAP.md](ROADMAP.md) for planned improvements.

> ⚠️ These are population estimates for general guidance. Always consult a paediatrician for personalised advice.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS)
- The **Expo Go** app on your phone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### Install & run

```bash
npm install
npx expo start
```

Scan the QR code shown in the terminal with Expo Go (iOS: Camera app; Android: scan inside Expo Go).

### Environment variables

The app currently stores data locally and does not require a backend. A Supabase client is scaffolded for future cloud sync. To enable it, copy the example file and fill in your own values:

```bash
cp .env.example .env
```

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

`.env` is gitignored and never committed.

## Project structure

```
app/                       Expo Router screens (file-based routing)
  index.tsx                Home — list of child profiles (hub + FAB)
  add-child.tsx            Add child form (modal)
  edit-child/[id].tsx      Edit child form
  nutrition/[id].tsx       Targets, BMI, tip, suggested foods
  growth/[id].tsx          Growth & history (trend chart)
  log-measurement/[id].tsx Log a dated measurement (modal)
  meal-plan/[id].tsx       Sample day of meals
  settings.tsx             Settings & data management
  about.tsx                About & data sources
components/
  ChildCard.tsx            Child list item (colour-coded avatar)
  NutritionPanel.tsx       Grouped daily targets + tap-to-learn modal
  FoodSuggestions.tsx      Age-appropriate, allergy-filtered foods
  GrowthLineChart.tsx      Interactive SVG line chart (weight/height/BMI)
  WaterTracker.tsx         Daily cups-of-water tally
  Segmented.tsx            Single-select selector
  ChipToggleGroup.tsx      Multi-select chips (allergies)
  Chip.tsx / Fab.tsx       Pill label / floating action button
data/
  guidelines.ts            DRI nutrient tables + calorie lookup tables
  nutrientInfo.ts          Plain-language nutrient explanations
  foodSuggestions.ts       Age-banded foods, nutrient + allergen tagged
  mealPlans.ts             Sample daily menus per age
  tips.ts                  Age-appropriate parenting tips
  allergens.ts             Allergen option list
lib/
  nutrition.ts             getNutritionNeeds() calculator
  foods.ts / meals.ts / tips.ts   Age-band content selectors
  storage.ts               Local persistence (AsyncStorage)
  settings.ts              Persisted preferences
  water.ts                 Per-day hydration counts
  summary.ts               Plain-text share summary builder
  sampleData.ts            Example profiles for first-run/testing
  utils.ts                 Shared helpers (unit/date/age/BMI)
  theme.ts                 Colour, shadow & avatar tokens
  supabase.ts              Supabase client (future cloud sync)
types/index.ts             Shared TypeScript types
```

## Tech stack

| Layer        | Technology                          |
| ------------ | ----------------------------------- |
| Framework    | Expo (SDK 54) + React Native        |
| Language     | TypeScript                          |
| Navigation   | Expo Router                         |
| Local storage| AsyncStorage                        |
| Backend (future) | Supabase                        |

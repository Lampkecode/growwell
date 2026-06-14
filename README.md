# KidNutri 🥦

A mobile app that helps parents look up daily nutrition targets for their children. Enter a child's name, date of birth, sex, weight, and activity level, and the app calculates personalised daily targets for calories, protein, fat, carbohydrates, calcium, iron, vitamin D, and fiber.

Built with **React Native (Expo)** and **TypeScript**.

## Features

- 👶 Add, edit, and remove multiple child profiles
- 📊 Daily nutrition targets tailored to age, sex, and activity level
- 📅 Native date picker for birth dates
- ⚖️ Weight entry in kg or lbs
- 💾 Profiles saved locally on the device (no account required)

## Nutrition data sources

Targets are based on authoritative public guidance — not arbitrary values:

- **Micronutrients & macronutrients** — [National Academies Dietary Reference Intakes (DRI)](https://www.ncbi.nlm.nih.gov/books/NBK545442/) and the [NIH Office of Dietary Supplements](https://ods.od.nih.gov/HealthInformation/nutrientrecommendations.aspx)
- **Calorie needs** — [Dietary Guidelines for Americans 2020–2025](https://www.dietaryguidelines.gov) Estimated Energy Requirements, by age × sex × activity level
- **Infants/toddlers (<3 yr)** — IOM Estimated Energy Requirement equation (weight-based)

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
app/                     Expo Router screens (file-based routing)
  (tabs)/
    index.tsx            Home — list of child profiles
    add-child.tsx        Add child form
  edit-child/[id].tsx    Edit child form
  nutrition/[id].tsx     Nutrition results for a child
components/
  ChildCard.tsx          Child list item
  NutritionPanel.tsx     Daily targets display
  Segmented.tsx          Reusable segmented selector
data/
  guidelines.ts          DRI nutrient tables + calorie lookup tables
lib/
  nutrition.ts           getNutritionNeeds() calculator
  storage.ts             Local persistence (AsyncStorage)
  utils.ts               Shared helpers (unit/date conversion)
  supabase.ts            Supabase client (future cloud sync)
types/index.ts           Shared TypeScript types
```

## Tech stack

| Layer        | Technology                          |
| ------------ | ----------------------------------- |
| Framework    | Expo (SDK 54) + React Native        |
| Language     | TypeScript                          |
| Navigation   | Expo Router                         |
| Local storage| AsyncStorage                        |
| Backend (future) | Supabase                        |

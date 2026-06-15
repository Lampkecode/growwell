# GrowWell — agent guide

Mobile app that gives parents accurate daily nutrition targets and food guidance
for their children, by age, sex, weight, and activity level.

## Stack
- React Native + **Expo SDK 54** + TypeScript, **Expo Router** (file-based routing).
- **Local-only** storage via AsyncStorage — no backend/auth currently. The
  Supabase client (`lib/supabase.ts`) and `app/(auth)/` screens are scaffolded
  but unused; keep them for possible future cloud sync.

## Commands
- `npm run start` — Expo dev server (use `--tunnel` if a device can't connect).
- `npm test` — Jest (`jest-expo`).
- `npx tsc --noEmit` — type-check.
- `npx expo export --platform ios --output-dir <tmp>` — full bundle; catches
  import/route errors without a device. Delete the output dir afterwards.

**Always verify a change with `tsc` + `jest` + a bundle before committing.**

## Project layout
- `app/` — screens. Home is `index.tsx` (hub + FAB). Add/log screens are modals.
  Other routes: `nutrition/[id]`, `growth/[id]`, `log-measurement/[id]`,
  `meal-plan/[id]`, `edit-child/[id]`, `compare`, `settings`, `about`.
- `lib/` — logic & selectors: `nutrition` (targets), `foods`, `meals`, `tips`,
  `focus`, `summary`, `water`, `settings`, `storage`, `utils`, `theme`.
- `data/` — static content tables (guidelines, foods, meals, tips, focus, allergens).
- `components/` — UI. `types/index.ts` — shared types.

## Conventions
- Use tokens from `lib/theme.ts` (`colors`, `shadow`, `avatarColors`) — avoid
  hard-coded hex in new code.
- Age-band content uses month ranges matching `AGE_GUIDELINES`; select via
  `ageInMonths()`.
- Pure logic in `lib/*` should have a unit test (use fake timers for
  age-dependent functions; the AsyncStorage jest mock for storage).
- Commit per feature with a clear message.

## Accuracy rules (the product's whole point)
- Nutrition values come from the **National Academies DRI**, **NIH ODS**, and
  the **Dietary Guidelines for Americans** (see `data/guidelines.ts` header).
- Do **not** invent or hand-type medical reference numbers. The deferred
  roadmap item — BMI-for-age / weight-for-age **percentiles** — needs the
  official CDC/WHO **LMS** tables imported from source, not typed by hand.
- Keep the "consult a paediatrician" framing; these are population estimates.

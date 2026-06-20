# GrowWell — Claude Code Guide

GrowWell is a React Native + Expo app that gives parents accurate daily nutrition targets and food guidance for their children based on age, sex, weight, activity level, and allergies.

**📝 Living Document**: This guide evolves as the project grows. Claude should update it freely whenever patterns change, new conventions emerge, or guidance becomes stale.

## Stack & Commands

**Tech**: React Native + Expo SDK 54 + TypeScript + Expo Router + AsyncStorage (local-only, no backend).

**Verify before committing**:
```bash
npx tsc --noEmit          # Type check
npm test                   # Jest (should pass ~106+ tests)
npx expo export --platform ios --output-dir /tmp/build  # Bundle
```

**Dev**: `npm run start` (use `--tunnel` if device can't connect)

**Subscriptions & Expo Go**: the app uses `react-native-iap` (native Nitro module) for the premium subscription. It's **lazy-loaded only in real builds** — `storeAvailable` in [lib/subscription.ts](lib/subscription.ts) detects Expo Go (`ExecutionEnvironment.StoreClient`) and skips it. **Expo Go still works**: the app is unlocked there (gate bypassed) so day-to-day dev is unaffected — but purchases/restore and the live paywall only run on an EAS **dev build** on a physical device (`npx expo start --dev-client`). Store/build setup: [docs/SUBSCRIPTION_SETUP.md](docs/SUBSCRIPTION_SETUP.md).

## Project Layout

- `app/` — Screens (Expo Router file-based). Entry: `index.tsx` (home hub). Routes: `nutrition/[id]`, `growth/[id]`, `log-measurement/[id]`, `planner/[id]` (weekly meal plan), `shopping/[id]` (persistent grocery list), `edit-child/[id]`, `settings`, `about`.
- `lib/` — Pure logic & AsyncStorage operations. Test with Jest + AsyncStorage mock.
- `data/` — Static tables (nutrition guidelines, foods, allergens, meal templates).
- `components/` — UI components. `types/index.ts` — shared types.

## Key Files

- `lib/theme.ts` — Color & shadow tokens (green primary palette).
- `lib/storage.ts` — Child profiles & intake logging.
- `lib/shopping.ts` — Persistent shopping list with quantity smart-merge.
- `app/shopping/[id].tsx` — Shopping UI with progress bar, share export, steppers, category picker.
- `app/planner/[id].tsx` — Weekly meal plan that pushes to shopping list.

## Code Conventions

1. **No hard-coded colors** — use `colors.*` from `lib/theme.ts`.
2. **Pure logic** → unit-tested in `lib/*.test.ts` (with AsyncStorage mock).
3. **Shopping lists**: Use max-merge for idempotence (QTY = max(existing, desired)).
4. **Component names**: PascalCase screens, kebab-case utility files.
5. **Imports**: Absolute paths from project root (no `../../../`).

## Accuracy (Non-Negotiable)

Nutrition values come from **National Academies DRI**, **NIH ODS**, **Dietary Guidelines** (see `data/guidelines.ts`). Do **not** invent medical reference numbers. CDC/WHO growth percentile LMS tables must be imported from official sources, never hand-typed.

## Testing

- Test files: `lib/*.test.ts` (Jest + jest-expo).
- Mock AsyncStorage: Use the header from `lib/mealRecommend.test.ts` or `lib/shopping.test.ts`.
- Fixture helper pattern: Define reusable builders (e.g. `reco(...)` in shopping.test.ts).

## Example / test profiles

The home screen's **"Add example profiles"** seeds a demo family from
`EXAMPLE_CHILDREN` in [lib/sampleData.ts](lib/sampleData.ts) — kids (Theo, Mia,
Dennis, Ella) plus adults/seniors (Mom, Grandma). Each spec seeds a full slice of
the app: measurement history, logged food, water/sugar (and alcohol for 21+), a
weight goal, recent + custom foods, a meal plan, and shopping items. They double as
the App Store screenshot/demo fixtures **and** a manual smoke test.

**Keep them current — update `EXAMPLE_CHILDREN` automatically whenever a change adds
or alters something a demo profile should exercise**, e.g.:
- a new tracked metric or new `Child` / `Measurement` field (e.g. head circumference),
- a new life stage or audience (e.g. adults/seniors),
- a new per-profile store or feature (favourites, dislikes, custom meals, goals, …),
- any notable feature that looks empty/unconvincing without seeded data.

Use realistic values (respect the **Accuracy** rules) and the existing date-offset
helpers so seeded dates stay recent. **Skip** it for pure refactors, copy tweaks, or
UI-only changes that need no seed data. If unsure whether a change warrants it, do it
and mention it in the commit. Sample data is validated by `lib/contentIntegrity.test.ts`
and friends — run the test suite after editing.

## Current State

✅ **Completed**: 
- Nutrition guidance by age/sex/weight.
- Food logging with daily totals.
- Growth percentiles (CDC LMS).
- Weekly meal planner with recommendation engine.
- Persistent shopping list with quantities, share export, planner consolidation.
- Profile photos for kids.
- Green color palette.

🚧 **Known Deferred**: Backend/cloud sync (the app is intentionally local-only). Backup/restore (full-snapshot file export/import) and BMI-for-age percentiles are now shipped.

## Security

⚠️ The app is **local-only** — no backend, no accounts, no Supabase (removed). All data lives in AsyncStorage on the device. There are no secrets to commit; if a `.env` is ever reintroduced for a service key, it must be git-ignored and **NEVER committed**.

## Git Workflow

- One feature per commit with a clear message.
- Push to main directly (no PRs; user reviews via GitHub).
- Don't amend published commits; create new ones.

## Claude Code Settings

- **Autocompact at 60%** — Conversation compacts when token usage reaches 60% to keep context clean and agile.

---

See `AGENTS.md` for a broader technical overview.

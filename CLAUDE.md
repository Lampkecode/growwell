# KidNutri — Claude Code Guide

KidNutri is a React Native + Expo app that gives parents accurate daily nutrition targets and food guidance for their children based on age, sex, weight, activity level, and allergies.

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

## Current State

✅ **Completed**: 
- Nutrition guidance by age/sex/weight.
- Food logging with daily totals.
- Growth percentiles (CDC LMS).
- Weekly meal planner with recommendation engine.
- Persistent shopping list with quantities, share export, planner consolidation.
- Profile photos for kids.
- Green color palette.

🚧 **Known Deferred**: Backend sync, BMI-for-age percentiles, backup/restore (scaffolded but not integrated into shopping yet).

## Security

⚠️ `.env` contains real Supabase credentials — **NEVER commit**. Only `.env.example` (with placeholders) is tracked.

## Git Workflow

- One feature per commit with a clear message.
- Push to main directly (no PRs; user reviews via GitHub).
- Don't amend published commits; create new ones.

## Claude Code Settings

- **Autocompact at 60%** — Conversation compacts when token usage reaches 60% to keep context clean and agile.

---

See `AGENTS.md` for a broader technical overview.

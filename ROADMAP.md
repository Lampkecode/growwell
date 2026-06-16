# GrowWell Roadmap

Researched ideas for making the app more accurate, more useful, and easier for
parents. Ordered roughly by value-to-effort.

## ✅ Shipped
- **Height + BMI** display (the *value*; percentile classification still pending — see below).
- **Growth tracking over time** — dated measurement history with a trend chart.
- **Food & meal suggestions per age** — nutrient-tagged, allergy-filtered foods, sample-day menu + portion guide.
- **Expanded targets** — water, vitamin A/C, zinc, potassium, and daily limits.
- **Nutrient focus**, age-appropriate **tips**, **hydration tracker**, **compare profiles**, **share summary**.
- **Settings** (units, sorting, data management), first-run **welcome**, unit-aware display.

## High value (need verified source data — do NOT hand-type)

### 1. ✅ BMI-for-age / weight-for-age **percentiles** — shipped
Weight-for-age, height-for-age, and BMI-for-age percentiles + CDC weight-status
category now show on the nutrition screen. Data is generated from the official
CDC LMS files by `scripts/build-growth-data.mjs` → `data/growthLms.ts`.
Remaining polish: plot points on the official **growth curves** (not just the
bar trend), and add **WHO** standards for under-2 / weight-for-length.

### 2. Food-group servings (MyPlate / Dietary Guidelines pattern)
- Show daily amounts per group (veg, fruit, grains, protein, dairy, oils) for
  the child's calorie level — a practical complement to the nutrient targets.
- ⚠️ Use the Dietary Guidelines **Healthy U.S.-Style Pattern** table (Appendix 3)
  keyed by calorie level; import it rather than transcribing by hand.

## Medium value

### 4. Hydration & supplement reminders
- Optional local notifications (`expo-notifications`) for water through the day
  or a daily vitamin-D reminder (commonly advised for breastfed infants).

### 5. Settings
- Default weight unit (kg/lbs) and measurement system.
- Light/dark theme (tokens already centralised in `lib/theme.ts`).

### 6. Optional cloud sync (future)
- The app is deliberately local-only today (no backend, no accounts). If
  multi-device sync or off-device backup is ever wanted, it would be built
  fresh as an **opt-in** feature — keeping the no-account default — rather than
  required infrastructure. (The earlier Supabase scaffolding has been removed.)

### 7. Share / export a nutrition summary
- Export a child's daily targets as a PDF or shareable image to bring to a
  paediatrician appointment (`expo-print` / `expo-sharing`).

## Polish / quality

### 8. Accuracy refinements
- Add **potassium**, **vitamin A/C**, **zinc**, and **folate** DRIs.
- Show calories as a small **range** rather than a single number to reflect
  individual variation.
- Allow **premature-birth correction** for infant age.

### 9. Internationalisation
- Localise copy and offer metric-first defaults for non-US users. Some figures
  (e.g. sodium guidance) differ by country (NHS vs USDA) — make the source
  selectable.

### 10. Quality engineering
- Unit tests for `getNutritionNeeds()` across boundary ages and both sexes.
- Accessibility pass (screen-reader labels, dynamic type, contrast).
- A device screenshot set for the README and app stores.

## Known limitations to revisit
- Age-group boundaries switch on whole months; a child exactly at a boundary
  (e.g. 12 months) falls into the younger band. Documented and acceptable for
  now.
- "Total water" includes water from food, which can be confusing — the info
  sheet clarifies this, but a "from drinks" sub-figure would be friendlier.

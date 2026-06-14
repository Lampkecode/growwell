# KidNutri Roadmap

Researched ideas for making the app more accurate, more useful, and easier for
parents. Ordered roughly by value-to-effort. Nothing here is committed work —
it's a backlog to pull from.

## High value

### 1. Growth status (BMI-for-age / weight-for-age percentiles)
The single most-requested thing parents want: *"is my child a healthy weight?"*

- Add a **height** field to the profile.
- Compute **BMI** (`kg / m²`) and classify it against **CDC BMI-for-age
  percentiles** (underweight `<5th`, healthy `5th–85th`, overweight
  `85th–95th`, obese `≥95th`); for under-2s use **WHO weight-for-length**.
- ⚠️ Accuracy note: this requires the official **LMS reference tables** (CDC
  for 2–20 yr, WHO for 0–5 yr). These must be imported from the source data,
  **not hand-typed**, to stay accurate. Plan: bundle the CDC/WHO LMS CSVs and
  compute z-scores/percentiles with the standard LMS formula.
- Present sensitively (avoid alarming language; always defer to a clinician).

### 2. Growth tracking over time
- Store a **history of weight (and height) measurements** with dates instead of
  a single current value.
- Plot them on the **WHO/CDC growth curves** so parents can see the trend.
- Needs a charting library (`react-native-svg` + `victory-native` or
  `react-native-gifted-charts`) and a small schema change in `lib/storage.ts`.

### 3. Food & meal suggestions per age
- For each age group, show **age-appropriate meal/snack ideas** and
  **portion guidance** (e.g. MyPlate / NHS "5 A Day").
- Tie into the existing nutrient info: from the "Iron" sheet, link to
  iron-rich meal ideas.

## Medium value

### 4. Hydration & supplement reminders
- Optional local notifications (`expo-notifications`) for water through the day
  or a daily vitamin-D reminder (commonly advised for breastfed infants).

### 5. Settings
- Default weight unit (kg/lbs) and measurement system.
- Light/dark theme (tokens already centralised in `lib/theme.ts`).

### 6. Cloud sync (re-enable Supabase)
- The Supabase client and auth screens are already scaffolded. Re-enabling
  gives multi-device sync and backup. Schema is in `supabase/schema.sql`;
  it would need `sex`, `activity_level`, and any new fields added.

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

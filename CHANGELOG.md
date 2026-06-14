# Changelog

All notable changes to KidNutri. Dates are approximate; see git history for detail.

## Unreleased

### Added (feature wave 2)
- **Food logging & daily progress** — log foods and track progress bars toward
  the day's targets. Food data generated from USDA FoodData Central
  (`scripts/build-food-db.mjs`).
- **Growth percentiles** — weight-for-age, height-for-age, and BMI-for-age with
  CDC weight-status category, generated from CDC LMS data
  (`scripts/build-growth-data.mjs`).
- **Reminders** — optional daily water/vitamin-D and monthly weigh-in notifications.
- **Backup & restore** — export/import all data to a JSON file.
- **Weekly meal planner** with an auto-deduplicated shopping list.

### Added
- **Profiles**: optional height with BMI display; per-child allergies.
- **Growth tracking**: dated weight/height history, trend chart, log/remove measurements.
- **Food guidance**: age-appropriate, nutrient-tagged, allergy-filtered suggested
  foods; a sample-day meal plan with portion guide.
- **More targets**: water, vitamin A/C, zinc, potassium, and daily limits
  (saturated fat, added sugars, sodium) alongside the originals.
- **Nutrient focus** callout and age-appropriate **tips**.
- **Hydration tracker** (daily cups toward the water target).
- **Compare profiles** side by side.
- **Share summary** via the system share sheet.
- **Settings**: default weight unit, profile sorting, clear-all data.
- First-run **welcome** card; **About & Sources** screen; supplements note.
- Example profiles for instant exploration.

### Changed
- Navigation reworked to a Home hub with a floating "Add" button and long-press
  card actions (replaced the two-tab layout).
- Refreshed visuals: colour-coded avatars, calorie hero, grouped target cards,
  consistent flat headers.
- Weight is shown in the parent's preferred unit (kg/lbs) throughout.
- Calories use the Dietary Guidelines EER tables (age × sex × activity);
  protein is scaled to the child's weight.

### Engineering
- Local-only storage (AsyncStorage); reads hardened against corrupt data.
- 45 Jest tests across calculator, content selectors, summary, and storage.
- Verified each change with `tsc`, `jest`, and a full Expo bundle.

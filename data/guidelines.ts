// Nutrient values: National Academies (NASEM) Dietary Reference Intakes (DRI)
//   - https://www.ncbi.nlm.nih.gov/books/NBK545442/
//   - https://ods.od.nih.gov/HealthInformation/nutrientrecommendations.aspx
// Sodium limits: NASEM 2019 Chronic Disease Risk Reduction Intake (CDRR).
// Potassium: NASEM 2019 Adequate Intake.
// Saturated fat & added sugar limits: Dietary Guidelines for Americans 2020–2025
//   (< 10% of total calories for ages 2+).
// Calorie values: Dietary Guidelines for Americans 2020–2025, Estimated Energy
//   Requirements by age, sex, and physical activity level. Infants/toddlers
//   (< 3 yr) use the IOM EER equation (see lib/nutrition.ts).
import { Sex } from '../types'

// A value that is either the same for both sexes (number) or differs by sex.
export type BySex = { male: number; female: number }
export type MaybeBySex = number | BySex

export function resolveBySex(value: MaybeBySex, sex: Sex): number {
  return typeof value === 'number' ? value : value[sex]
}

// Fat is expressed as a fixed AI (grams) for infants and as an AMDR
// percentage-of-energy range for everyone aged 1+.
export type FatTarget =
  | { type: 'grams'; grams: number }
  | { type: 'percent'; minPct: number; maxPct: number }

export interface AgeGroupGuideline {
  label: string
  minMonths: number
  maxMonths: number
  proteinPerKg: number // g per kg body weight per day (RDA, or AI for infants)
  fat: FatTarget
  carbs: number // g/day (RDA, or AI for infants)
  fiber: MaybeBySex | null // g/day (AI), null for infants
  water: MaybeBySex // litres/day total water (AI)
  calcium: MaybeBySex // mg/day (sex-specific for 51–70: women need more)
  iron: MaybeBySex // mg/day
  vitaminD: number // IU/day
  vitaminA: MaybeBySex // mcg RAE/day
  vitaminC: MaybeBySex // mg/day
  zinc: MaybeBySex // mg/day
  potassium: MaybeBySex // mg/day
  sodiumLimit: number | null // mg/day (CDRR); null for infants < 1 yr
}

export const AGE_GUIDELINES: AgeGroupGuideline[] = [
  {
    label: '0–6 months',
    minMonths: 0,
    maxMonths: 6,
    proteinPerKg: 1.52,
    fat: { type: 'grams', grams: 31 },
    carbs: 60,
    fiber: null,
    water: 0.7,
    calcium: 200,
    iron: 0.27,
    vitaminD: 400,
    vitaminA: 400,
    vitaminC: 40,
    zinc: 2,
    potassium: 400,
    sodiumLimit: null,
  },
  {
    label: '7–12 months',
    minMonths: 7,
    maxMonths: 12,
    proteinPerKg: 1.2,
    fat: { type: 'grams', grams: 30 },
    carbs: 95,
    fiber: null,
    water: 0.8,
    calcium: 260,
    iron: 11,
    vitaminD: 400,
    vitaminA: 500,
    vitaminC: 50,
    zinc: 3,
    potassium: 860,
    sodiumLimit: null,
  },
  {
    label: '1–3 years',
    minMonths: 13,
    maxMonths: 47,
    proteinPerKg: 1.05,
    fat: { type: 'percent', minPct: 30, maxPct: 40 },
    carbs: 130,
    fiber: 19,
    water: 1.3,
    calcium: 700,
    iron: 7,
    vitaminD: 600,
    vitaminA: 300,
    vitaminC: 15,
    zinc: 3,
    potassium: 2000,
    sodiumLimit: 1200,
  },
  {
    label: '4–8 years',
    minMonths: 48,
    maxMonths: 107,
    proteinPerKg: 0.95,
    fat: { type: 'percent', minPct: 25, maxPct: 35 },
    carbs: 130,
    fiber: 25,
    water: 1.7,
    calcium: 1000,
    iron: 10,
    vitaminD: 600,
    vitaminA: 400,
    vitaminC: 25,
    zinc: 5,
    potassium: 2300,
    sodiumLimit: 1500,
  },
  {
    label: '9–13 years',
    minMonths: 108,
    maxMonths: 167,
    proteinPerKg: 0.95,
    fat: { type: 'percent', minPct: 25, maxPct: 35 },
    carbs: 130,
    fiber: { male: 31, female: 26 },
    water: { male: 2.4, female: 2.1 },
    calcium: 1300,
    iron: 8,
    vitaminD: 600,
    vitaminA: 600,
    vitaminC: 45,
    zinc: 8,
    potassium: { male: 2500, female: 2300 },
    sodiumLimit: 1800,
  },
  {
    label: '14–18 years',
    minMonths: 168,
    maxMonths: 228,
    proteinPerKg: 0.85,
    fat: { type: 'percent', minPct: 25, maxPct: 35 },
    carbs: 130,
    fiber: { male: 38, female: 26 },
    water: { male: 3.3, female: 2.3 },
    calcium: 1300,
    iron: { male: 11, female: 15 },
    vitaminD: 600,
    vitaminA: { male: 900, female: 700 },
    vitaminC: { male: 75, female: 65 },
    zinc: { male: 11, female: 9 },
    potassium: { male: 3000, female: 2300 },
    sodiumLimit: 2300,
  },
  // ── Adults ── National Academies DRIs (RDA/AI). Protein 0.8 g/kg; fat/carb
  // ranges per the AMDR; sodium per the 2019 CDRR (2,300 mg). Calcium, iron,
  // fiber, and vitamin D shift with age/sex as noted below.
  {
    label: '19–30 years',
    minMonths: 229,
    maxMonths: 360,
    proteinPerKg: 0.8,
    fat: { type: 'percent', minPct: 20, maxPct: 35 },
    carbs: 130,
    fiber: { male: 38, female: 25 },
    water: { male: 3.7, female: 2.7 },
    calcium: 1000,
    iron: { male: 8, female: 18 },
    vitaminD: 600,
    vitaminA: { male: 900, female: 700 },
    vitaminC: { male: 90, female: 75 },
    zinc: { male: 11, female: 8 },
    potassium: { male: 3400, female: 2600 },
    sodiumLimit: 2300,
  },
  {
    label: '31–50 years',
    minMonths: 361,
    maxMonths: 600,
    proteinPerKg: 0.8,
    fat: { type: 'percent', minPct: 20, maxPct: 35 },
    carbs: 130,
    fiber: { male: 38, female: 25 },
    water: { male: 3.7, female: 2.7 },
    calcium: 1000,
    iron: { male: 8, female: 18 },
    vitaminD: 600,
    vitaminA: { male: 900, female: 700 },
    vitaminC: { male: 90, female: 75 },
    zinc: { male: 11, female: 8 },
    potassium: { male: 3400, female: 2600 },
    sodiumLimit: 2300,
  },
  {
    label: '51–70 years',
    minMonths: 601,
    maxMonths: 840,
    proteinPerKg: 0.8,
    fat: { type: 'percent', minPct: 20, maxPct: 35 },
    carbs: 130,
    fiber: { male: 30, female: 21 }, // fiber AI drops after 50
    water: { male: 3.7, female: 2.7 },
    calcium: { male: 1000, female: 1200 }, // women 51+ need more
    iron: 8, // women's iron RDA drops to 8 post-menopause
    vitaminD: 600,
    vitaminA: { male: 900, female: 700 },
    vitaminC: { male: 90, female: 75 },
    zinc: { male: 11, female: 8 },
    potassium: { male: 3400, female: 2600 },
    sodiumLimit: 2300,
  },
  {
    label: '71+ years',
    minMonths: 841,
    maxMonths: 1440,
    proteinPerKg: 0.8,
    fat: { type: 'percent', minPct: 20, maxPct: 35 },
    carbs: 130,
    fiber: { male: 30, female: 21 },
    water: { male: 3.7, female: 2.7 },
    calcium: 1200,
    iron: 8,
    vitaminD: 800, // vitamin D RDA rises to 800 IU at 71+
    vitaminA: { male: 900, female: 700 },
    vitaminC: { male: 90, female: 75 },
    zinc: { male: 11, female: 8 },
    potassium: { male: 3400, female: 2600 },
    sodiumLimit: 2300,
  },
]

// Estimated daily calorie needs (kcal/day) for ages 3–18, keyed by sex and
// whole-year age. Tuple order: [sedentary, moderately active, active].
// Source: Dietary Guidelines for Americans 2020–2025, Appendix 2.
export const CALORIE_TABLE: Record<Sex, Record<number, [number, number, number]>> = {
  male: {
    3: [1000, 1400, 1400],
    4: [1200, 1400, 1600],
    5: [1200, 1400, 1600],
    6: [1400, 1600, 1800],
    7: [1400, 1600, 1800],
    8: [1400, 1600, 2000],
    9: [1600, 1800, 2000],
    10: [1600, 1800, 2200],
    11: [1800, 2000, 2200],
    12: [1800, 2200, 2400],
    13: [2000, 2200, 2600],
    14: [2000, 2400, 2800],
    15: [2200, 2600, 3000],
    16: [2400, 2800, 3200],
    17: [2400, 2800, 3200],
    18: [2400, 2800, 3200],
  },
  female: {
    3: [1000, 1200, 1400],
    4: [1200, 1400, 1400],
    5: [1200, 1400, 1600],
    6: [1200, 1400, 1600],
    7: [1200, 1600, 1800],
    8: [1400, 1600, 1800],
    9: [1400, 1600, 1800],
    10: [1400, 1800, 2000],
    11: [1600, 1800, 2000],
    12: [1600, 2000, 2200],
    13: [1600, 2000, 2200],
    14: [1800, 2000, 2400],
    15: [1800, 2000, 2400],
    16: [1800, 2000, 2400],
    17: [1800, 2000, 2400],
    18: [1800, 2000, 2400],
  },
}

// Adult estimated calorie needs (kcal/day), by age band, sex, and activity.
// Tuple order: [sedentary, moderately active, active].
// Source: Dietary Guidelines for Americans 2020–2025, Appendix 2.
export interface CalorieBand {
  minYear: number
  maxYear: number
  male: [number, number, number]
  female: [number, number, number]
}

export const ADULT_CALORIE_BANDS: CalorieBand[] = [
  { minYear: 19, maxYear: 20, male: [2600, 2800, 3000], female: [2000, 2200, 2400] },
  { minYear: 21, maxYear: 25, male: [2400, 2800, 3000], female: [2000, 2200, 2400] },
  { minYear: 26, maxYear: 30, male: [2400, 2600, 3000], female: [1800, 2000, 2400] },
  { minYear: 31, maxYear: 35, male: [2400, 2600, 3000], female: [1800, 2000, 2200] },
  { minYear: 36, maxYear: 40, male: [2400, 2600, 2800], female: [1800, 2000, 2200] },
  { minYear: 41, maxYear: 45, male: [2200, 2600, 2800], female: [1800, 2000, 2200] },
  { minYear: 46, maxYear: 50, male: [2200, 2400, 2800], female: [1800, 2000, 2200] },
  { minYear: 51, maxYear: 55, male: [2200, 2400, 2800], female: [1600, 1800, 2200] },
  { minYear: 56, maxYear: 60, male: [2200, 2400, 2600], female: [1600, 1800, 2200] },
  { minYear: 61, maxYear: 65, male: [2000, 2400, 2600], female: [1600, 1800, 2000] },
  { minYear: 66, maxYear: 70, male: [2000, 2200, 2600], female: [1600, 1800, 2000] },
  { minYear: 71, maxYear: 75, male: [2000, 2200, 2600], female: [1600, 1800, 2000] },
  { minYear: 76, maxYear: 200, male: [2000, 2200, 2400], female: [1600, 1800, 2000] },
]

// Estimated calories for an adult (19+) at a whole-year age, sex, and activity
// index (0 sedentary, 1 moderate, 2 active).
export function adultCalories(year: number, sex: Sex, activityIndex: 0 | 1 | 2): number {
  const band =
    ADULT_CALORIE_BANDS.find((b) => year >= b.minYear && year <= b.maxYear) ??
    ADULT_CALORIE_BANDS[ADULT_CALORIE_BANDS.length - 1]
  return band[sex][activityIndex]
}

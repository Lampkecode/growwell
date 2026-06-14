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
  calcium: number // mg/day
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

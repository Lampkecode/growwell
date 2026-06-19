import { FoodNutrition } from '../data/foodNutrition'
import { IntakeEntry } from './intake'
import { NutritionNeeds } from '../types'

const NUTRIENTS = [
  'calories',
  'protein',
  'fat',
  'saturatedFat',
  'carbs',
  'sugar',
  'fiber',
  'calcium',
  'iron',
  'vitaminA',
  'vitaminC',
  'vitaminD',
  'zinc',
  'potassium',
  'sodium',
] as const

export type IntakeTotals = Record<(typeof NUTRIENTS)[number], number>

// Sums logged foods into per-nutrient totals.
export function sumIntake(entries: IntakeEntry[], foods: FoodNutrition[]): IntakeTotals {
  const byId = new Map(foods.map((f) => [f.id, f]))
  const totals = Object.fromEntries(NUTRIENTS.map((n) => [n, 0])) as IntakeTotals
  for (const e of entries) {
    const f = byId.get(e.foodId)
    if (!f) continue
    for (const n of NUTRIENTS) totals[n] += f[n] * e.servings
  }
  for (const n of NUTRIENTS) totals[n] = Math.round(totals[n] * 10) / 10
  return totals
}

export interface ProgressRow {
  label: string
  unit: string
  total: number
  target: number
  pct: number // 0–100, capped
}

// Progress toward the "aim for" daily targets (not the limit nutrients).
const ROWS: { label: string; unit: string; from: keyof IntakeTotals; target: keyof NutritionNeeds }[] = [
  { label: 'Calories', unit: 'kcal', from: 'calories', target: 'calories' },
  { label: 'Protein', unit: 'g', from: 'protein', target: 'protein' },
  { label: 'Fiber', unit: 'g', from: 'fiber', target: 'fiber' },
  { label: 'Calcium', unit: 'mg', from: 'calcium', target: 'calcium' },
  { label: 'Iron', unit: 'mg', from: 'iron', target: 'iron' },
  { label: 'Vitamin C', unit: 'mg', from: 'vitaminC', target: 'vitaminC' },
  { label: 'Vitamin D', unit: 'IU', from: 'vitaminD', target: 'vitaminD' },
  { label: 'Potassium', unit: 'mg', from: 'potassium', target: 'potassium' },
]

export function buildProgress(totals: IntakeTotals, needs: NutritionNeeds): ProgressRow[] {
  return ROWS.flatMap((r) => {
    const target = needs[r.target]
    if (typeof target !== 'number' || target <= 0) return []
    const total = totals[r.from]
    return [
      {
        label: r.label,
        unit: r.unit,
        total: Math.round(total),
        target,
        pct: Math.min(100, Math.round((total / target) * 100)),
      },
    ]
  })
}

export interface LimitRow {
  label: string
  unit: string
  total: number
  limit: number
  over: boolean
}

// "Stay under" limits, tracked from the food log. Only the nutrients the food DB
// actually carries (sodium, saturated fat) — the added-sugar limit isn't here
// because USDA gives total sugar, not added sugar (shown separately as info).
const LIMITS: { label: string; unit: string; from: keyof IntakeTotals; limit: keyof NutritionNeeds }[] = [
  { label: 'Saturated fat', unit: 'g', from: 'saturatedFat', limit: 'saturatedFatMax' },
  { label: 'Sodium', unit: 'mg', from: 'sodium', limit: 'sodiumLimit' },
]

export function buildLimits(totals: IntakeTotals, needs: NutritionNeeds): LimitRow[] {
  return LIMITS.flatMap((r) => {
    const limit = needs[r.limit]
    if (typeof limit !== 'number' || limit <= 0) return []
    const total = Math.round(totals[r.from])
    return [{ label: r.label, unit: r.unit, total, limit, over: total > limit }]
  })
}

import { sumIntake, buildProgress, buildLimits } from './intakeTotals'
import { FoodNutrition } from '../data/foodNutrition'
import { NutritionNeeds } from '../types'

const foods: FoodNutrition[] = [
  {
    id: 'banana', name: 'Banana', serving: '1 medium',
    calories: 105, protein: 1.3, fat: 0.4, saturatedFat: 0.1, carbs: 27, sugar: 14.4, fiber: 3.1,
    calcium: 6, iron: 0.3, vitaminA: 4, vitaminC: 10.3, vitaminD: 0,
    zinc: 0.2, potassium: 422, sodium: 1,
  },
  {
    id: 'milk', name: 'Whole milk', serving: '1 cup',
    calories: 149, protein: 7.7, fat: 8, saturatedFat: 4.5, carbs: 12, sugar: 12.3, fiber: 0,
    calcium: 276, iron: 0.1, vitaminA: 112, vitaminC: 0, vitaminD: 124,
    zinc: 1, potassium: 322, sodium: 105,
  },
]

describe('sumIntake', () => {
  it('sums foods scaled by servings', () => {
    const totals = sumIntake(
      [{ foodId: 'banana', servings: 2 }, { foodId: 'milk', servings: 1 }],
      foods
    )
    expect(totals.calories).toBe(359) // 105*2 + 149
    expect(totals.calcium).toBe(288) // 6*2 + 276
    expect(totals.potassium).toBe(1166) // 422*2 + 322
  })

  it('ignores unknown foods', () => {
    const totals = sumIntake([{ foodId: 'ghost', servings: 3 }], foods)
    expect(totals.calories).toBe(0)
  })

  it('sums saturated fat and total sugar', () => {
    const totals = sumIntake(
      [{ foodId: 'banana', servings: 2 }, { foodId: 'milk', servings: 1 }],
      foods
    )
    expect(totals.saturatedFat).toBe(4.7) // 0.1*2 + 4.5
    expect(totals.sugar).toBe(41.1) // 14.4*2 + 12.3
  })
})

describe('buildLimits', () => {
  const needs = { saturatedFatMax: 16, sodiumLimit: 1500 } as NutritionNeeds

  it('flags a nutrient that exceeds its limit', () => {
    const totals = sumIntake(
      Array(20).fill({ foodId: 'milk', servings: 1 }), // sodium 2100 > 1500
      foods
    )
    const sodium = buildLimits(totals, needs).find((r) => r.label === 'Sodium')!
    expect(sodium.over).toBe(true)
    expect(sodium.limit).toBe(1500)
  })

  it('does not flag a nutrient under its limit', () => {
    const totals = sumIntake([{ foodId: 'milk', servings: 1 }], foods)
    const satFat = buildLimits(totals, needs).find((r) => r.label === 'Saturated fat')!
    expect(satFat.over).toBe(false)
  })

  it('omits limits that are null or zero', () => {
    const totals = sumIntake([{ foodId: 'milk', servings: 1 }], foods)
    const rows = buildLimits(totals, { saturatedFatMax: null, sodiumLimit: null } as NutritionNeeds)
    expect(rows).toHaveLength(0)
  })
})

describe('buildProgress', () => {
  const needs = {
    calories: 1000, protein: 13, fiber: 19, calcium: 700, iron: 7,
    vitaminC: 15, vitaminD: 600, potassium: 2000,
  } as NutritionNeeds

  it('computes capped percentages against targets', () => {
    const totals = sumIntake([{ foodId: 'milk', servings: 1 }], foods)
    const rows = buildProgress(totals, needs)
    const calcium = rows.find((r) => r.label === 'Calcium')!
    expect(calcium.pct).toBe(Math.round((276 / 700) * 100))
    expect(rows.every((r) => r.pct <= 100)).toBe(true)
  })

  it('omits targets that are null or zero', () => {
    const totals = sumIntake([], foods)
    const rows = buildProgress(totals, { ...needs, fiber: null } as NutritionNeeds)
    expect(rows.find((r) => r.label === 'Fiber')).toBeUndefined()
  })
})

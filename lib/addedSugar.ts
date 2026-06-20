import { IntakeEntry } from './intake'

// Curated grams of ADDED sugar per serving, for the few foods in the catalogue
// that actually contain it. Whole and unsweetened foods are intentionally absent
// and default to 0 — their sugar is natural (fruit, milk, plain yogurt), so
// summing this never counts natural sugar against the added-sugar limit.
//
// USDA can't supply this (its "added sugars" field is empty for SR Legacy foods),
// so these are conservative estimates for sweetened items (brands vary); whole
// foods are definitively 0. Per the listed serving in data/foodNutrition.ts.
export const ADDED_SUGAR: Record<string, number> = {
  'chocolate-milk': 12, // ~half of total sugar is added; the rest is lactose
  'graham-crackers': 4,
  pancake: 3,
  'oat-cereal': 3,
  waffle: 2,
  bagel: 1,
  'mac-cheese': 1,
}

// Added sugar (g) for one serving of a food. Unknown/whole foods → 0.
export function addedSugarFor(foodId: string): number {
  return ADDED_SUGAR[foodId] ?? 0
}

// Total ADDED sugar (g) across a day's logged foods, scaled by servings and
// rounded. Natural-sugar foods contribute nothing.
export function sumAddedSugar(entries: IntakeEntry[]): number {
  let g = 0
  for (const e of entries) g += addedSugarFor(e.foodId) * e.servings
  return Math.round(g)
}

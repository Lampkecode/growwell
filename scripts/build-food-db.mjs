// Generates data/foodNutrition.ts from the USDA FoodData Central SR Legacy
// bulk dataset (public domain, no API key, no rate limits).
//
// 1) Download + unzip:
//    curl -sSL -o sr.zip "https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_json_2018-04.zip"
//    unzip sr.zip
// 2) Run: node scripts/build-food-db.mjs <path-to-sr_legacy_json>
//
// Source: USDA FoodData Central (https://fdc.nal.usda.gov).
import { readFile, writeFile } from 'node:fs/promises'

const jsonPath = process.argv[2] || process.env.FDC_SR_JSON
if (!jsonPath) {
  console.error('Usage: node scripts/build-food-db.mjs <sr_legacy_json_path>')
  process.exit(1)
}

// slug, display name, exact SR Legacy description, [words to fall back on],
// household serving label, serving grams. Nutrient values come from USDA.
const FOODS = [
  ['milk-whole', 'Whole milk', 'Milk, whole, 3.25% milkfat, with added vitamin D', ['milk', 'whole', '3.25'], '1 cup', 244],
  ['yogurt-plain', 'Plain yogurt', 'Yogurt, plain, whole milk', ['yogurt', 'plain', 'whole'], '1 cup', 245],
  ['cheddar', 'Cheddar cheese', "Cheese, cheddar (Includes foods for USDA's Food Distribution Program)", ['cheese, cheddar (includes'], '1 slice', 28],
  ['egg', 'Egg (cooked)', 'Egg, whole, cooked, hard-boiled', ['egg', 'hard-boiled'], '1 egg', 50],
  ['chicken-breast', 'Chicken breast', 'Chicken, broilers or fryers, breast, meat only, cooked, roasted', ['chicken', 'breast', 'roasted'], '3 oz', 85],
  ['ground-beef', 'Ground beef (90% lean)', 'Beef, ground, 90% lean meat / 10% fat, patty, cooked, broiled', ['beef', 'ground', '90%'], '3 oz', 85],
  ['salmon', 'Salmon', 'Fish, salmon, Atlantic, farmed, cooked, dry heat', ['salmon', 'cooked'], '3 oz', 85],
  ['banana', 'Banana', 'Bananas, raw', ['banana', 'raw'], '1 medium', 118],
  ['apple', 'Apple', "Apples, raw, gala, with skin (Includes foods for USDA's Food Distribution Program)", ['apples, raw, gala'], '1 medium', 182],
  ['strawberries', 'Strawberries', 'Strawberries, raw', ['strawberries', 'raw'], '1 cup', 152],
  ['orange', 'Orange', 'Oranges, raw, all commercial varieties', ['orange', 'raw'], '1 medium', 131],
  ['broccoli', 'Broccoli (cooked)', 'Broccoli, cooked, boiled, drained, without salt', ['broccoli', 'cooked'], '1/2 cup', 78],
  ['carrot', 'Carrot', 'Carrots, raw', ['carrots', 'raw'], '1 medium', 61],
  ['sweet-potato', 'Sweet potato', 'Sweet potato, cooked, baked in skin, flesh, without salt', ['sweet potato', 'baked'], '1 medium', 114],
  ['spinach', 'Spinach (cooked)', 'Spinach, cooked, boiled, drained, without salt', ['spinach', 'cooked'], '1/2 cup', 90],
  ['rice-white', 'White rice', 'Rice, white, long-grain, regular, enriched, cooked', ['rice', 'white', 'cooked'], '1/2 cup', 79],
  ['oatmeal', 'Oatmeal', 'Cereals, oats, regular and quick, not fortified, dry', ['oats', 'regular'], '1/2 cup dry', 40],
  ['bread-wheat', 'Wholewheat bread', 'Bread, whole-wheat, commercially prepared', ['bread', 'whole-wheat'], '1 slice', 28],
  ['pasta', 'Pasta (cooked)', 'Pasta, cooked, enriched, without added salt', ['pasta', 'cooked'], '1/2 cup', 70],
  ['peanut-butter', 'Peanut butter', 'Peanut butter, smooth style, without salt', ['peanut butter', 'smooth'], '1 tbsp', 16],
  ['black-beans', 'Black beans', 'Beans, black, mature seeds, cooked, boiled, without salt', ['beans, black', 'cooked'], '1/2 cup', 86],
  ['lentils', 'Lentils', 'Lentils, mature seeds, cooked, boiled, without salt', ['lentils', 'cooked'], '1/2 cup', 99],
  ['tofu', 'Tofu', 'Tofu, raw, firm, prepared with calcium sulfate', ['tofu', 'firm'], '1/2 cup', 126],
  ['avocado', 'Avocado', 'Avocados, raw, all commercial varieties', ['avocados', 'raw'], '1/2 fruit', 100],
  ['almonds', 'Almonds', 'Nuts, almonds', ['nuts, almonds'], '1 oz', 28],
  ['blueberries', 'Blueberries', 'Blueberries, raw', ['blueberries', 'raw'], '1 cup', 148],
]

// USDA nutrientId -> our field. Vitamin D µg (1114) is converted to IU (×40);
// some foods instead carry IU directly (1110).
const MAP = {
  1008: 'calories',
  1003: 'protein',
  1004: 'fat',
  1005: 'carbs',
  1079: 'fiber',
  1087: 'calcium',
  1089: 'iron',
  1106: 'vitaminA',
  1162: 'vitaminC',
  1095: 'zinc',
  1092: 'potassium',
  1093: 'sodium',
}

const db = JSON.parse(await readFile(jsonPath))
const all = db.SRLegacyFoods

function findFood(desc, words) {
  const exact = all.find((f) => f.description === desc)
  if (exact) return exact
  return all.find((f) => words.every((w) => f.description.toLowerCase().includes(w.toLowerCase())))
}

const results = []
for (const [id, name, desc, words, serving, grams] of FOODS) {
  const food = findFood(desc, words)
  if (!food) {
    console.warn(`  ✗ MISS: ${name}`)
    continue
  }
  const by = {}
  for (const fn of food.foodNutrients) {
    const nid = fn.nutrient?.id
    if (nid != null) by[nid] = fn.amount
  }
  const factor = grams / 100
  const out = { id, name, serving }
  for (const [nid, field] of Object.entries(MAP)) {
    out[field] = Math.round((by[nid] ?? 0) * factor * 10) / 10
  }
  // Vitamin D: prefer µg (1114 ×40 → IU), else IU directly (1110).
  const vitD = by[1114] != null ? by[1114] * 40 : (by[1110] ?? 0)
  out.vitaminD = Math.round(vitD * factor * 10) / 10
  results.push(out)
  console.log(`  ✓ ${name}  ←  ${food.description}`)
}

const banner = `// AUTO-GENERATED by scripts/build-food-db.mjs from USDA FoodData Central (SR Legacy).
// Do not edit by hand. Amounts are per the listed serving.
// Source: https://fdc.nal.usda.gov (public domain).
export interface FoodNutrition {
  id: string
  name: string
  serving: string
  calories: number
  protein: number
  fat: number
  carbs: number
  fiber: number
  calcium: number
  iron: number
  vitaminA: number
  vitaminC: number
  vitaminD: number
  zinc: number
  potassium: number
  sodium: number
}
`

const body = `export const FOODS: FoodNutrition[] = ${JSON.stringify(results, null, 2)}\n`
await writeFile(new URL('../data/foodNutrition.ts', import.meta.url), banner + '\n' + body)
console.log(`\nWrote data/foodNutrition.ts with ${results.length}/${FOODS.length} foods.`)

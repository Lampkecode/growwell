// Updates data/foodNutrition.ts from the USDA FoodData Central SR Legacy bulk
// dataset (public domain, no API key, no rate limits).
//
// 1) Download + unzip:
//    curl -sSL -o sr.zip "https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_json_2018-04.zip"
//    unzip sr.zip
// 2) Run: node scripts/build-food-db.mjs <path-to-sr_legacy_json>
//
// MERGE + IDEMPOTENT: the foods listed below are (re)generated from the dataset
// and merged into data/foodNutrition.ts BY ID. Crucially:
//   - Any food already in the data file that is NOT listed here is PRESERVED
//     (a handful of legacy foods were generated from a different FDC source and
//     can't be reproduced from this SR Legacy dump — they live only in the data
//     file). So re-running NEVER drops foods.
//   - When a regenerated food's values match what's already on disk, the
//     existing entry is kept byte-for-byte. So a no-op run leaves the file
//     unchanged (clean `git diff`).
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
  ["milk-whole", "Whole milk", "Milk, whole, 3.25% milkfat, with added vitamin D", [], "1 cup", 244],
  ["yogurt-plain", "Plain yogurt", "Yogurt, plain, whole milk", [], "1 cup", 245],
  ["cheddar", "Cheddar cheese", "Cheese, cheddar (Includes foods for USDA's Food Distribution Program)", [], "1 slice", 28],
  ["egg", "Egg (cooked)", "Egg, whole, cooked, hard-boiled", [], "1 egg", 50],
  ["chicken-breast", "Chicken breast", "Chicken, broilers or fryers, breast, meat only, cooked, roasted", [], "3 oz", 85],
  ["ground-beef", "Ground beef (90% lean)", "Beef, ground, 90% lean meat / 10% fat, patty, cooked, broiled", [], "3 oz", 85],
  ["salmon", "Salmon", "Fish, salmon, Atlantic, farmed, cooked, dry heat", [], "3 oz", 85],
  ["banana", "Banana", "Bananas, raw", [], "1 medium", 118],
  ["apple", "Apple", "Apples, raw, gala, with skin (Includes foods for USDA's Food Distribution Program)", [], "1 medium", 182],
  ["strawberries", "Strawberries", "Strawberries, raw", [], "1 cup", 152],
  ["orange", "Orange", "Oranges, raw, all commercial varieties", [], "1 medium", 131],
  ["broccoli", "Broccoli (cooked)", "Broccoli, cooked, boiled, drained, without salt", [], "1/2 cup", 78],
  ["carrot", "Carrot", "Carrots, raw", [], "1 medium", 61],
  ["sweet-potato", "Sweet potato", "Sweet potato, cooked, baked in skin, flesh, without salt", [], "1 medium", 114],
  ["spinach", "Spinach (cooked)", "Spinach, cooked, boiled, drained, without salt", [], "1/2 cup", 90],
  ["rice-white", "White rice", "Rice, white, long-grain, regular, enriched, cooked", [], "1/2 cup", 79],
  ["oatmeal", "Oatmeal", "Cereals, oats, regular and quick, not fortified, dry", [], "1/2 cup dry", 40],
  ["bread-wheat", "Wholewheat bread", "Bread, whole-wheat, commercially prepared", [], "1 slice", 28],
  ["pasta", "Pasta (cooked)", "Pasta, cooked, enriched, without added salt", [], "1/2 cup", 70],
  ["peanut-butter", "Peanut butter", "Peanut butter, smooth style, without salt", [], "1 tbsp", 16],
  ["black-beans", "Black beans", "Beans, black, mature seeds, cooked, boiled, without salt", [], "1/2 cup", 86],
  ["lentils", "Lentils", "Lentils, mature seeds, cooked, boiled, without salt", [], "1/2 cup", 99],
  ["tofu", "Tofu", "Tofu, raw, firm, prepared with calcium sulfate", [], "1/2 cup", 126],
  ["avocado", "Avocado", "Avocados, raw, all commercial varieties", [], "1/2 fruit", 100],
  ["almonds", "Almonds", "Nuts, almonds", [], "1 oz", 28],
  ["blueberries", "Blueberries", "Blueberries, raw", [], "1 cup", 148],
  ["cucumber", "Cucumber", "Cucumber, with peel, raw", [], "1/2 cup", 52],
  ["tomato", "Tomato", "Tomatoes, red, ripe, raw, year round average", [], "1 medium", 123],
  ["bell-pepper", "Bell pepper", "Peppers, sweet, red, raw", [], "1/2 cup", 75],
  ["cauliflower", "Cauliflower", "Cauliflower, raw", [], "1/2 cup", 50],
  ["watermelon", "Watermelon", "Watermelon, raw", [], "1 cup", 152],
  ["cantaloupe", "Cantaloupe", "Melons, cantaloupe, raw", [], "1 cup", 160],
  ["pineapple", "Pineapple", "Pineapple, raw, all varieties", [], "1 cup", 165],
  ["kiwi", "Kiwi", "Kiwifruit, green, raw", [], "1 fruit", 69],
  ["raspberries", "Raspberries", "Raspberries, raw", [], "1 cup", 123],
  ["peach", "Peach", "Peaches, yellow, raw", [], "1 medium", 150],
  ["plum", "Plum", "Plums, raw", [], "1 fruit", 66],
  ["raisins", "Raisins", "Raisins, golden, seedless", [], "1/4 cup", 41],
  ["applesauce", "Applesauce", "Applesauce, canned, unsweetened, with added ascorbic acid", [], "1/2 cup", 122],
  ["cottage-cheese", "Cottage cheese", "Cheese, cottage, lowfat, 2% milkfat", [], "1/2 cup", 113],
  ["hummus", "Hummus", "Hummus, commercial", [], "2 tbsp", 30],
  ["chickpeas", "Chickpeas", "Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled, with salt", [], "1/2 cup", 82],
  ["edamame", "Edamame", "Edamame, frozen, prepared", [], "1/2 cup", 78],
  ["ham", "Ham", "Ham, sliced, regular (approximately 11% fat)", [], "2 oz", 56],
  ["cashews", "Cashews", "Nuts, cashew nuts, dry roasted, without salt added", [], "1 oz", 28],
  ["walnuts", "Walnuts", "Nuts, walnuts, english", [], "1 oz", 28],
  ["butter", "Butter", "Butter, salted", [], "1 tsp", 5],
  ["crackers", "Saltine crackers", "Crackers, saltines, fat-free, low-sodium", [], "5 crackers", 15],
  ["bagel", "Bagel", "Bagels, plain, enriched, with calcium propionate (includes onion, poppy, sesame)", [], "1/2 bagel", 52],
  ["waffle", "Waffle", "Waffles, plain, frozen, ready -to-heat, toasted", [], "1 waffle", 33],
  ["pancake", "Pancake", "Pancakes, plain, prepared from recipe", [], "1 pancake", 38],
  ["graham-crackers", "Graham crackers", "Cookies, graham crackers, plain or honey, lowfat", [], "2 squares", 14],
  ["couscous", "Couscous", "Couscous, cooked", [], "1/2 cup", 79],
  // Whole-food "legacy" items, re-added so they carry saturated fat + sugar
  // (previously generated from a non-SR-Legacy source). Only the items whose
  // regenerated calories matched the originals within ~5% are kept here; the
  // rest (steak, pork-chop, tuna, chicken-thigh, greek-yogurt, brown-rice, peas,
  // corn) matched a different cut/form in SR Legacy, so they stay as their
  // preserved originals with sat-fat/sugar left at 0.
  ["turkey", "Turkey breast", "Turkey, all classes, breast, meat only, cooked, roasted", ["turkey", "breast", "meat only", "roasted"], "3 oz", 85],
  ["shrimp", "Shrimp", "Crustaceans, shrimp, mixed species, cooked, moist heat", ["shrimp", "cooked"], "3 oz", 85],
  ["mozzarella", "Mozzarella", "Cheese, mozzarella, whole milk", ["mozzarella", "whole milk"], "1 oz", 28],
  ["milk-2percent", "2% milk", "Milk, reduced fat, fluid, 2% milkfat, with added vitamin A and vitamin D", ["milk", "2%", "reduced fat"], "1 cup", 244],
  ["quinoa", "Quinoa", "Quinoa, cooked", ["quinoa", "cooked"], "1/2 cup", 92],
  ["green-beans", "Green beans", "Beans, snap, green, cooked, boiled, drained, without salt", ["snap", "green", "boiled", "without salt"], "1/2 cup", 63],
  ["grapes", "Grapes", "Grapes, red or green (European type, such as Thompson seedless), raw", ["grapes", "raw"], "1 cup", 151],
  ["pear", "Pear", "Pears, raw", ["pears", "raw"], "1 medium", 178],
  ["mango", "Mango", "Mangos, raw", ["mango", "raw"], "1 cup", 165],
  // ── Expanded catalogue: more common family foods (verified by USDA match) ──
  ["cherries", "Cherries", "Cherries, sweet, raw", ["cherries", "sweet", "raw"], "1 cup", 154],
  ["blackberries", "Blackberries", "Blackberries, raw", ["blackberries", "raw"], "1 cup", 144],
  ["mandarin", "Mandarin orange", "Tangerines, (mandarin oranges), raw", ["tangerines", "mandarin", "raw"], "1 medium", 88],
  ["potato", "Potato (baked)", "Potatoes, flesh and skin, baked", ["potatoes", "flesh and skin", "baked"], "1 medium", 173],
  ["zucchini", "Zucchini", "Squash, summer, zucchini, includes skin, cooked, boiled, drained, without salt", ["zucchini", "cooked", "without salt"], "1/2 cup", 90],
  ["mushrooms", "Mushrooms", "Mushrooms, white, raw", ["mushrooms", "white", "raw"], "1/2 cup", 35],
  ["romaine", "Romaine lettuce", "Lettuce, cos or romaine, raw", ["romaine", "raw"], "1 cup", 47],
  ["celery", "Celery", "Celery, raw", ["celery", "raw"], "1 stalk", 40],
  ["asparagus", "Asparagus", "Asparagus, cooked, boiled, drained, without salt", ["asparagus", "boiled", "drained"], "1/2 cup", 90],
  ["kale", "Kale", "Kale, cooked, boiled, drained, without salt", ["kale", "boiled", "without salt"], "1/2 cup", 65],
  ["cod", "Cod", "Fish, cod, Atlantic, cooked, dry heat", ["cod", "atlantic", "cooked"], "3 oz", 85],
  ["kidney-beans", "Kidney beans", "Beans, kidney, red, mature seeds, cooked, boiled, without salt", ["kidney", "red", "boiled", "without salt"], "1/2 cup", 89],
  ["pinto-beans", "Pinto beans", "Beans, pinto, mature seeds, cooked, boiled, without salt", ["pinto", "boiled", "without salt"], "1/2 cup", 86],
  ["bacon", "Bacon", "Pork, cured, bacon, cooked, baked", ["bacon", "cooked", "baked"], "2 slices", 16],
  ["hot-dog", "Hot dog", "Frankfurter, beef, unheated", ["frankfurter", "beef"], "1 frank", 45],
  ["sunflower-seeds", "Sunflower seeds", "Seeds, sunflower seed kernels, dried", ["sunflower", "kernels", "dried"], "1 oz", 28],
  ["swiss", "Swiss cheese", "Cheese, swiss", ["cheese, swiss"], "1 slice", 28],
  ["cream-cheese", "Cream cheese", "Cheese, cream", ["cheese, cream"], "1 tbsp", 14],
  ["string-cheese", "String cheese", "Cheese, mozzarella, low moisture, part-skim", ["mozzarella", "part-skim"], "1 stick", 28],
  ["chocolate-milk", "Chocolate milk", "Milk, chocolate, fluid, commercial, reduced fat, with added vitamin A and vitamin D", ["chocolate", "reduced fat"], "1 cup", 250],
  ["white-bread", "White bread", "Bread, white, commercially prepared", ["bread", "white", "commercially"], "1 slice", 25],
  ["tortilla", "Flour tortilla", "Tortillas, ready-to-bake or -fry, flour, refrigerated", ["tortillas", "flour"], "1 tortilla", 49],
  ["english-muffin", "English muffin", "Muffins, English, plain, enriched, with ca prop (includes sourdough)", ["muffins", "english", "plain"], "1 muffin", 57],
  ["popcorn", "Popcorn", "Snacks, popcorn, air-popped", ["popcorn", "air-popped"], "1 cup", 8],
  ["pretzels", "Pretzels", "Snacks, pretzels, hard, plain, salted", ["pretzels", "hard", "salted"], "1 oz", 28],
  ["orange-juice", "Orange juice", "Orange juice, raw", ["orange juice", "raw"], "1 cup", 248],
  ["apple-juice", "Apple juice", "Apple juice, canned or bottled, unsweetened, without added ascorbic acid", ["apple juice", "unsweetened"], "1 cup", 248],
]

// USDA nutrientId -> our field. Vitamin D µg (1114) is converted to IU (×40);
// some foods instead carry IU directly (1110).
const MAP = {
  1008: 'calories',
  1003: 'protein',
  1004: 'fat',
  1258: 'saturatedFat', // Fatty acids, total saturated
  1005: 'carbs',
  2000: 'sugar', // Sugars, total (incl. natural) — informational, not "added sugar"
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
  if (!words.length) return null
  const matches = all.filter((f) => words.every((w) => f.description.toLowerCase().includes(w.toLowerCase())))
  if (!matches.length) return null
  // Prefer the simplest (shortest) description — usually the basic/raw form.
  return matches.sort((a, b) => a.description.length - b.description.length)[0]
}

const generated = {}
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
  const vitD = by[1114] != null ? by[1114] * 40 : (by[1110] ?? 0)
  out.vitaminD = Math.round(vitD * factor * 10) / 10
  generated[id] = out
}

// --- Merge into the existing data file, preserving order + unlisted foods ---
const dataPath = new URL('../data/foodNutrition.ts', import.meta.url)
const src = await readFile(dataPath, 'utf8')
const arrStart = src.indexOf('[', src.indexOf('FoodNutrition[] = ') + 18)
const arrEnd = src.lastIndexOf(']')
const existing = JSON.parse(src.slice(arrStart, arrEnd + 1))

const NUTRIENTS = ['calories', 'protein', 'fat', 'saturatedFat', 'carbs', 'sugar', 'fiber', 'calcium', 'iron', 'vitaminA', 'vitaminC', 'vitaminD', 'zinc', 'potassium', 'sodium']
const sameValues = (a, b) => a.serving === b.serving && NUTRIENTS.every((k) => (a[k] ?? 0) === (b[k] ?? 0))

const seen = new Set(existing.map((f) => f.id))
// Keep existing entries byte-for-byte when unchanged; only swap in a regenerated
// one if its values actually differ. Unlisted foods pass through untouched.
const merged = existing.map((f) => {
  const g = generated[f.id]
  return g && !sameValues(g, f) ? g : f
})
const appended = Object.values(generated).filter((g) => !seen.has(g.id))
const finalArr = [...merged, ...appended]

// Backfill any entry that predates a newly-added column (incl. the legacy foods
// that can't be regenerated from this dump) so every food satisfies the type.
for (const f of finalArr) {
  if (f.saturatedFat == null) f.saturatedFat = 0
  if (f.sugar == null) f.sugar = 0
}

await writeFile(dataPath, src.slice(0, arrStart) + JSON.stringify(finalArr, null, 2) + src.slice(arrEnd + 1))

const preserved = existing.filter((f) => !generated[f.id]).map((f) => f.id)
const changed = existing.filter((f) => generated[f.id] && !sameValues(generated[f.id], f)).map((f) => f.id)
console.log(
  `Generated ${Object.keys(generated).length}/${FOODS.length}; preserved ${preserved.length} legacy ` +
    `(${preserved.join(', ') || 'none'}); changed ${changed.length} (${changed.join(', ') || 'none'}); ` +
    `added ${appended.length}; total ${finalArr.length}.`
)

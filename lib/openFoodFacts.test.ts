import { mapOffProduct, mapOffAllergens } from './openFoodFacts'

describe('mapOffProduct', () => {
  it('maps a product with kcal + a serving size', () => {
    const food = mapOffProduct({
      status: 1,
      product: {
        product_name: 'Greek Yogurt',
        serving_size: '170 g',
        serving_quantity: 170,
        nutriments: {
          'energy-kcal_100g': 59,
          proteins_100g: 10,
          fat_100g: 0.4,
          carbohydrates_100g: 3.6,
          fiber_100g: 0,
          sodium_100g: 0.036, // grams → 36 mg per 100g
        },
      },
    })
    expect(food).not.toBeNull()
    expect(food!.name).toBe('Greek Yogurt')
    expect(food!.serving).toBe('170 g')
    // 59 kcal/100g × 1.7 = ~100
    expect(food!.calories).toBe(100)
    expect(food!.protein).toBe(17)
    expect(food!.sodium).toBe(61) // 0.036 g/100g × 1000 × 1.7 ≈ 61 mg
  })

  it('maps saturated fat and total sugar, scaled to the serving', () => {
    const food = mapOffProduct({
      status: 1,
      product: {
        product_name: 'Choc bar',
        serving_size: '50 g',
        serving_quantity: 50,
        nutriments: {
          'energy-kcal_100g': 500,
          'saturated-fat_100g': 12,
          sugars_100g: 48,
        },
      },
    })
    expect(food!.saturatedFat).toBe(6) // 12 × 0.5
    expect(food!.sugar).toBe(24) // 48 × 0.5
  })

  it('falls back to per-100g when no serving quantity is given', () => {
    const food = mapOffProduct({
      status: 1,
      product: {
        product_name: 'Crackers',
        nutriments: { 'energy-kcal_100g': 450, proteins_100g: 9 },
      },
    })
    expect(food!.serving).toBe('100 g')
    expect(food!.calories).toBe(450)
    expect(food!.protein).toBe(9)
  })

  it('converts kJ to kcal when kcal is absent', () => {
    const food = mapOffProduct({
      status: 1,
      product: {
        product_name: 'Juice',
        nutriments: { energy_100g: 188 }, // kJ → ~45 kcal
      },
    })
    expect(food!.calories).toBe(45)
  })

  it('returns null for an unknown barcode (status 0)', () => {
    expect(mapOffProduct({ status: 0 })).toBeNull()
  })

  it('returns null when the product has no usable name', () => {
    expect(mapOffProduct({ status: 1, product: { nutriments: {} } })).toBeNull()
  })

  it('uses generic_name or brands when product_name is missing', () => {
    const food = mapOffProduct({
      status: 1,
      product: { brands: 'StoreBrand', nutriments: { 'energy-kcal_100g': 100 } },
    })
    expect(food!.name).toBe('StoreBrand')
  })

  it('maps allergen tags onto the product', () => {
    const food = mapOffProduct({
      status: 1,
      product: {
        product_name: 'Granola bar',
        nutriments: { 'energy-kcal_100g': 450 },
        allergens_tags: ['en:peanuts', 'en:milk', 'en:gluten'],
      },
    })
    expect(food!.allergens.sort()).toEqual(['milk', 'peanuts', 'wheat'])
  })

  it('defaults allergens to an empty array when absent', () => {
    const food = mapOffProduct({
      status: 1,
      product: { product_name: 'Plain rice', nutriments: { 'energy-kcal_100g': 130 } },
    })
    expect(food!.allergens).toEqual([])
  })
})

describe('mapOffAllergens', () => {
  it('maps known tags, dedupes, and ignores unknown ones', () => {
    expect(
      mapOffAllergens(['en:crustaceans', 'en:molluscs', 'en:unknown-thing', 'EN:Milk']).sort()
    ).toEqual(['milk', 'shellfish'])
  })

  it('returns an empty array for missing tags', () => {
    expect(mapOffAllergens(undefined)).toEqual([])
    expect(mapOffAllergens([])).toEqual([])
  })
})

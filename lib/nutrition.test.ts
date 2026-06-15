import {
  getNutritionNeeds,
  ageInMonths,
  calorieRange,
  formatCalorieRange,
  totalWaterCups,
  drinkWaterCups,
} from './nutrition'

// Freeze "today" so age-derived calculations are deterministic.
beforeAll(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-06-15T12:00:00'))
})

afterAll(() => {
  jest.useRealTimers()
})

describe('ageInMonths', () => {
  it('computes whole months from a birth date', () => {
    expect(ageInMonths('2021-06-10')).toBe(60)
    expect(ageInMonths('2026-03-10')).toBe(3)
  })
})

describe('getNutritionNeeds — 5-year-old boy, 18 kg, moderately active', () => {
  const n = getNutritionNeeds('2021-06-10', 18, 'male', 'moderate')

  it('places the child in the right age group', () => {
    expect(n.ageGroup).toBe('4–8 years')
    expect(n.isUnderTwo).toBe(false)
  })

  it('reads calories from the DGA table (male age 5, moderate)', () => {
    expect(n.calories).toBe(1400)
  })

  it('scales protein to body weight (0.95 g/kg × 18)', () => {
    expect(n.protein).toBe(17)
  })

  it('derives fat range and daily limits from calories', () => {
    expect(n.fatMin).toBe(39)
    expect(n.fatMax).toBe(54)
    expect(n.saturatedFatMax).toBe(16)
    expect(n.addedSugarMax).toBe(35)
  })

  it('uses the correct micronutrients and sodium limit', () => {
    expect(n.calcium).toBe(1000)
    expect(n.iron).toBe(10)
    expect(n.vitaminD).toBe(600)
    expect(n.vitaminA).toBe(400)
    expect(n.vitaminC).toBe(25)
    expect(n.zinc).toBe(5)
    expect(n.potassium).toBe(2300)
    expect(n.fiber).toBe(25)
    expect(n.water).toBeCloseTo(1.7)
    expect(n.sodiumLimit).toBe(1500)
  })
})

describe('getNutritionNeeds — 15-year-old girl, 55 kg, active', () => {
  const n = getNutritionNeeds('2011-06-10', 55, 'female', 'active')

  it('uses female teen values', () => {
    expect(n.ageGroup).toBe('14–18 years')
    expect(n.calories).toBe(2400)
    expect(n.protein).toBe(47) // 0.85 × 55
    expect(n.iron).toBe(15) // higher for menstruating teens
    expect(n.vitaminC).toBe(65) // 75 for boys
    expect(n.zinc).toBe(9) // 11 for boys
    expect(n.fiber).toBe(26)
    expect(n.water).toBeCloseTo(2.3)
    expect(n.sodiumLimit).toBe(2300)
  })
})

describe('getNutritionNeeds — 3-month-old infant, 6 kg', () => {
  const n = getNutritionNeeds('2026-03-10', 6, 'male', 'moderate')

  it('uses the infant energy equation and AI fat in grams', () => {
    expect(n.ageGroup).toBe('0–6 months')
    expect(n.isUnderTwo).toBe(true)
    expect(n.calories).toBe(609) // 89×6 − 100 + 175
    expect(n.fatMin).toBe(31)
    expect(n.fatMax).toBe(31)
  })

  it('omits limits and fiber that do not apply to infants', () => {
    expect(n.fiber).toBeNull()
    expect(n.saturatedFatMax).toBeNull()
    expect(n.addedSugarMax).toBeNull()
    expect(n.sodiumLimit).toBeNull()
  })
})

describe('age band boundaries', () => {
  it('clamps ages over 18 to the oldest band', () => {
    const n = getNutritionNeeds('2005-06-10', 70, 'male', 'moderate') // ~21 years
    expect(n.ageGroup).toBe('14–18 years')
  })

  it('places a child exactly at a band edge in the higher band', () => {
    const n = getNutritionNeeds('2022-06-10', 16, 'female', 'moderate') // 48 months
    expect(n.ageGroup).toBe('4–8 years')
  })

  it('uses the 4–6 month energy deposition for a 5-month-old', () => {
    const n = getNutritionNeeds('2026-01-10', 7, 'male', 'moderate') // 5 months
    expect(n.calories).toBe(579) // 89×7 − 100 + 56
  })
})

describe('sex and activity differences', () => {
  it('gives teen boys less iron than teen girls', () => {
    const boy = getNutritionNeeds('2010-06-10', 60, 'male', 'moderate')
    const girl = getNutritionNeeds('2010-06-10', 60, 'female', 'moderate')
    expect(boy.iron).toBe(11)
    expect(girl.iron).toBe(15)
  })

  it('increases calories with activity level', () => {
    const sedentary = getNutritionNeeds('2016-06-10', 30, 'male', 'sedentary')
    const active = getNutritionNeeds('2016-06-10', 30, 'male', 'active')
    expect(active.calories).toBeGreaterThan(sedentary.calories)
  })

  it('scales protein with body weight at a fixed age', () => {
    const light = getNutritionNeeds('2021-06-10', 15, 'male', 'moderate')
    const heavy = getNutritionNeeds('2021-06-10', 25, 'male', 'moderate')
    expect(heavy.protein).toBeGreaterThan(light.protein)
  })
})

describe('calorieRange / formatCalorieRange', () => {
  it('brackets the value by ~7% rounded to the nearest 10', () => {
    expect(calorieRange(1400)).toEqual({ low: 1300, high: 1500 }) // ±100
    expect(calorieRange(600)).toEqual({ low: 560, high: 640 }) // ±40
  })

  it('keeps the point value centred inside the band', () => {
    const { low, high } = calorieRange(1850)
    expect(low).toBeLessThan(1850)
    expect(high).toBeGreaterThan(1850)
    expect(1850 - low).toBe(high - 1850)
  })

  it('applies a ±20 floor for very small values', () => {
    expect(calorieRange(200)).toEqual({ low: 180, high: 220 })
  })

  it('formats with a thousands separator and en-dash', () => {
    expect(formatCalorieRange(1400)).toBe('1,300–1,500')
  })
})

describe('water cups', () => {
  it('converts total litres to cups', () => {
    expect(totalWaterCups(1.7)).toBe(7)
  })

  it('drinks figure (~80%) is lower than the total', () => {
    expect(drinkWaterCups(1.7)).toBe(6)
    expect(drinkWaterCups(1.7)).toBeLessThan(totalWaterCups(1.7))
  })
})

describe('under-two boundary and infant energy bands', () => {
  it('flags under-two at 23 months but not at 24 months', () => {
    expect(getNutritionNeeds('2024-08-10', 12, 'male', 'moderate').isUnderTwo).toBe(true) // 22mo
    expect(getNutritionNeeds('2024-06-10', 12, 'male', 'moderate').isUnderTwo).toBe(false) // 24mo
  })

  it('uses the 7–12 month energy deposition (+22) for a 9-month-old', () => {
    const n = getNutritionNeeds('2025-09-10', 9, 'male', 'moderate') // 9 months
    expect(n.calories).toBe(723) // 89×9 − 100 + 22
    expect(n.isUnderTwo).toBe(true)
    expect(n.fiber).toBeNull()
  })

  it('raises infant calories as weight increases (weight-based equation)', () => {
    const lighter = getNutritionNeeds('2026-03-10', 5, 'male', 'moderate') // 3mo
    const heavier = getNutritionNeeds('2026-03-10', 7, 'male', 'moderate')
    expect(heavier.calories).toBeGreaterThan(lighter.calories)
  })
})

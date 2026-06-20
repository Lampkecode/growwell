import { addedSugarFor, sumAddedSugar } from './addedSugar'

describe('addedSugarFor', () => {
  it('returns the curated value for a sweetened food', () => {
    expect(addedSugarFor('chocolate-milk')).toBe(12)
  })
  it('returns 0 for whole/unsweetened foods and unknown ids', () => {
    expect(addedSugarFor('banana')).toBe(0) // natural sugar only
    expect(addedSugarFor('grapes')).toBe(0)
    expect(addedSugarFor('apple-juice')).toBe(0) // 100% juice, no added
    expect(addedSugarFor('custom_abc')).toBe(0)
  })
})

describe('sumAddedSugar', () => {
  it('sums added sugar scaled by servings, ignoring natural-sugar foods', () => {
    const total = sumAddedSugar([
      { foodId: 'banana', servings: 2 }, // 0
      { foodId: 'chocolate-milk', servings: 1 }, // 12
      { foodId: 'graham-crackers', servings: 2 }, // 8
    ])
    expect(total).toBe(20)
  })
  it('is 0 for a whole-food day', () => {
    expect(
      sumAddedSugar([
        { foodId: 'apple', servings: 1 },
        { foodId: 'milk-whole', servings: 1 },
        { foodId: 'chicken-breast', servings: 1 },
      ])
    ).toBe(0)
  })
})

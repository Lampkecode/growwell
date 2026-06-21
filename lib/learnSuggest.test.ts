jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import { topicsForAges } from './learnSuggest'

// ageInMonths is computed from "now", so use birth dates relative to a frozen clock.
beforeAll(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-06-21T12:00:00'))
})
afterAll(() => jest.useRealTimers())

describe('topicsForAges', () => {
  it('returns nothing for no profiles', () => {
    expect(topicsForAges([])).toEqual([])
  })

  it('maps an infant to feeding + food safety', () => {
    expect(topicsForAges(['2026-01-01'])).toEqual(['Feeding by age', 'Food safety & allergies'])
  })

  it('maps an adult to adults & seniors + healthy eating', () => {
    expect(topicsForAges(['1990-01-01'])).toEqual(['Healthy eating', 'Adults & seniors'])
  })

  it('unions a household and returns canonical topic order with no dupes', () => {
    // toddler (~2y) + teen (~14y) + adult
    const topics = topicsForAges(['2024-03-01', '2012-01-01', '1985-01-01'])
    expect(topics).toEqual([
      'Feeding by age',
      'Healthy eating',
      'Picky eating & mealtimes',
      'Food safety & allergies',
      'Growth & weight',
      'Adults & seniors',
    ])
    expect(new Set(topics).size).toBe(topics.length)
  })
})

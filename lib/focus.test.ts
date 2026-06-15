import { getFocus } from './focus'

beforeAll(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-06-15T12:00:00'))
})
afterAll(() => jest.useRealTimers())

describe('getFocus', () => {
  it('returns a nutrient focus with a reason for a toddler', () => {
    const f = getFocus('2024-06-10', 'male') // 24 months
    expect(typeof f.nutrient).toBe('string')
    expect(f.nutrient.length).toBeGreaterThan(0)
    expect(typeof f.reason).toBe('string')
    expect(f.reason.length).toBeGreaterThan(0)
  })

  it('is deterministic for the same input', () => {
    expect(getFocus('2021-06-10', 'female')).toEqual(getFocus('2021-06-10', 'female'))
  })

  it('falls back to the last band for ages beyond the table', () => {
    const f = getFocus('2005-06-10', 'male') // ~21 years
    expect(f.nutrient.length).toBeGreaterThan(0)
  })
})

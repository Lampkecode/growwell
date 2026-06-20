import { dayOfYear, pickByDay } from './dayOfYear'

describe('dayOfYear', () => {
  it('is 1 on Jan 1 and increments daily', () => {
    expect(dayOfYear(new Date(2026, 0, 1))).toBe(1)
    expect(dayOfYear(new Date(2026, 0, 2))).toBe(2)
    expect(dayOfYear(new Date(2026, 1, 1))).toBe(32)
  })
})

describe('pickByDay', () => {
  const items = ['a', 'b', 'c']
  it('is stable within a day and cycles across days', () => {
    expect(pickByDay(items, new Date(2026, 0, 1))).toBe(pickByDay(items, new Date(2026, 0, 1)))
    expect(pickByDay(items, new Date(2026, 0, 1))).toBe('b') // day 1 % 3
    expect(pickByDay(items, new Date(2026, 0, 2))).toBe('c') // day 2 % 3
    expect(pickByDay(items, new Date(2026, 0, 3))).toBe('a') // day 3 % 3
  })
  it('throws on an empty list', () => {
    expect(() => pickByDay([])).toThrow()
  })
})

import { getTip } from './tips'

beforeAll(() => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date('2026-06-15T12:00:00'))
})
afterAll(() => jest.useRealTimers())

describe('getTip', () => {
  it('returns the same non-empty tip for a fixed index', () => {
    expect(getTip('2021-06-10', 0)).toBe(getTip('2021-06-10', 0))
    expect(getTip('2021-06-10', 0).length).toBeGreaterThan(0)
  })

  it('wraps out-of-range indices instead of returning undefined', () => {
    const tip = getTip('2021-06-10', 999)
    expect(typeof tip).toBe('string')
    expect(tip.length).toBeGreaterThan(0)
  })

  it('returns a non-empty tip when no index is given', () => {
    expect(getTip('2026-03-10').length).toBeGreaterThan(0)
  })
})

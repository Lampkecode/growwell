import { getTip, getTips } from './tips'
import { TIP_BANDS } from '../data/tips'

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

  it('is stable within a day but rotates across days (tip of the day)', () => {
    const d1 = new Date('2026-06-15T08:00:00')
    const d1late = new Date('2026-06-15T22:00:00')
    const d2 = new Date('2026-06-16T08:00:00')
    expect(getTip('2021-06-10', undefined, d1)).toBe(getTip('2021-06-10', undefined, d1late))
    // Across consecutive days the index advances, so a multi-tip band rotates.
    const seen = new Set(
      Array.from({ length: 7 }, (_, k) =>
        getTip('2021-06-10', undefined, new Date(2026, 5, 15 + k))
      )
    )
    expect(seen.size).toBeGreaterThan(1)
    expect(getTip('2021-06-10', undefined, d2).length).toBeGreaterThan(0)
  })

  it('covers adults and seniors, not just children', () => {
    expect(getTip('1990-01-01', 0).length).toBeGreaterThan(0) // ~36y adult
    expect(getTip('1948-01-01', 0).length).toBeGreaterThan(0) // ~78y senior
  })
})

describe('getTips', () => {
  it('returns the full band list (≥5) and includes the tip of the day', () => {
    const tips = getTips('2021-06-10')
    expect(tips.length).toBeGreaterThanOrEqual(5)
    expect(tips).toContain(getTip('2021-06-10'))
  })

  it('returns the senior band for an older adult', () => {
    expect(getTips('1948-01-01')).toBe(TIP_BANDS[TIP_BANDS.length - 1].tips)
  })
})

describe('TIP_BANDS', () => {
  it('cover ages contiguously from birth with no gaps', () => {
    const sorted = [...TIP_BANDS].sort((a, b) => a.minMonths - b.minMonths)
    expect(sorted[0].minMonths).toBe(0)
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i].minMonths).toBe(sorted[i - 1].maxMonths + 1)
    }
  })

  it('every band has at least five non-empty tips', () => {
    for (const band of TIP_BANDS) {
      expect(band.tips.length).toBeGreaterThanOrEqual(5)
      for (const t of band.tips) expect(t.trim().length).toBeGreaterThan(0)
    }
  })
})

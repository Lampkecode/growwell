import { describeGrowthTrend, describeValueTrend } from './growthInterpretation'
import { Measurement } from '../types'
import { SeriesPoint } from './growthSeries'

// Build a measurement at a date with weight (and optional height).
function m(date: string, weight_kg: number, height_cm?: number): Measurement {
  return { date, weight_kg, height_cm }
}

describe('describeValueTrend (adult raw-value trend)', () => {
  const pt = (date: string, value: number): SeriesPoint => ({ date, value })

  it('returns null with no points', () => {
    expect(describeValueTrend('weight', [], 'kg')).toBeNull()
  })
  it('states the value for a single point', () => {
    expect(describeValueTrend('weight', [pt('2026-01-01', 68)], 'kg')).toBe('Weight is 68 kg.')
  })
  it('calls a small change steady (within ~2%)', () => {
    const s = describeValueTrend('weight', [pt('2026-01-01', 68), pt('2026-06-01', 68.5)], 'kg')
    expect(s).toMatch(/held steady/)
  })
  it('describes a rise and an ease with magnitude', () => {
    expect(describeValueTrend('weight', [pt('a', 62), pt('b', 66)], 'kg')).toMatch(/risen 4 kg/)
    expect(describeValueTrend('weight', [pt('a', 66), pt('b', 62)], 'kg')).toMatch(/eased 4 kg/)
  })
})

describe('describeGrowthTrend', () => {
  const birth = '2022-01-01' // ~3-4 yrs across the 2024-2025 dates below
  const sex = 'male' as const

  it('returns null with no measurements', () => {
    expect(describeGrowthTrend('weight', sex, birth, [])).toBeNull()
  })

  it('describes a single reading as "currently around the Nth percentile"', () => {
    const text = describeGrowthTrend('weight', sex, birth, [m('2025-01-01', 15)])
    expect(text).toMatch(/Weight is currently around the \d+\w+ percentile\./)
  })

  it('calls a near-flat trend steady', () => {
    // Two close weights at similar ages → tiny percentile change.
    const text = describeGrowthTrend('weight', sex, birth, [
      m('2024-12-01', 15.0),
      m('2025-01-01', 15.2),
    ])
    expect(text).toMatch(/tracking steadily/)
  })

  it('describes a clear climb', () => {
    const text = describeGrowthTrend('weight', sex, birth, [
      m('2024-06-01', 12), // low percentile
      m('2025-01-01', 19), // much higher
    ])
    expect(text).toMatch(/climbed from the/)
  })

  it('describes a clear drop', () => {
    const text = describeGrowthTrend('weight', sex, birth, [
      m('2024-06-01', 19),
      m('2025-01-01', 12),
    ])
    expect(text).toMatch(/eased from the/)
  })

  it('returns null for BMI when height is missing (no BMI percentile)', () => {
    expect(describeGrowthTrend('bmi', sex, birth, [m('2025-01-01', 15)])).toBeNull()
  })

  it('skips height when a measurement has no height', () => {
    // No heights recorded → no height percentile points → null.
    expect(describeGrowthTrend('height', sex, birth, [m('2025-01-01', 15)])).toBeNull()
  })
})

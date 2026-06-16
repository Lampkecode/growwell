import { describeGrowthTrend } from './growthInterpretation'
import { Measurement } from '../types'

// Build a measurement at a date with weight (and optional height).
function m(date: string, weight_kg: number, height_cm?: number): Measurement {
  return { date, weight_kg, height_cm }
}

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

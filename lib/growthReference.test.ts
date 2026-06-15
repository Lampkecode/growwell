import { zForPercentile, referenceValue } from './growthStandards'
import { buildReferenceBands } from './growthReference'

describe('zForPercentile (probit)', () => {
  it('returns 0 at the median', () => {
    expect(zForPercentile(0.5)).toBeCloseTo(0, 4)
  })

  it('is symmetric around the median', () => {
    expect(zForPercentile(0.975)).toBeCloseTo(-zForPercentile(0.025), 2)
  })

  it('matches the known 97.5th percentile z (~1.96)', () => {
    expect(zForPercentile(0.975)).toBeCloseTo(1.96, 2)
  })

  it('matches the known 3rd percentile z (~-1.88)', () => {
    expect(zForPercentile(0.03)).toBeCloseTo(-1.881, 2)
  })
})

describe('referenceValue', () => {
  it('returns the median (M) at the 50th percentile', () => {
    // The 50th percentile must be a positive, plausible infant weight in kg.
    const median = referenceValue('weight', 'male', 12, 50)
    expect(median).not.toBeNull()
    expect(median!).toBeGreaterThan(7)
    expect(median!).toBeLessThan(13)
  })

  it('orders percentiles: 3rd < 50th < 97th', () => {
    const p3 = referenceValue('weight', 'female', 24, 3)!
    const p50 = referenceValue('weight', 'female', 24, 50)!
    const p97 = referenceValue('weight', 'female', 24, 97)!
    expect(p3).toBeLessThan(p50)
    expect(p50).toBeLessThan(p97)
  })

  it('returns null for BMI under 2 years', () => {
    expect(referenceValue('bmi', 'male', 18, 50)).toBeNull()
  })

  it('returns null beyond the table range', () => {
    expect(referenceValue('height', 'male', 999, 50)).toBeNull()
  })
})

describe('buildReferenceBands', () => {
  const dates = ['2025-01-01', '2025-07-01', '2026-01-01']

  it('builds 3rd/50th/97th bands for weight, ordered low→high at each sample', () => {
    const bands = buildReferenceBands('weight', 'male', '2024-01-01', dates, 'kg', 'cm')
    expect(bands.map((b) => b.percentile)).toEqual([3, 50, 97])
    // At the same x, the 3rd band sits below the 97th.
    const p3 = bands[0].points[0].value
    const p97 = bands[2].points[0].value
    expect(p3).toBeLessThan(p97)
  })

  it('converts weight to lbs when requested', () => {
    const kg = buildReferenceBands('weight', 'male', '2024-01-01', dates, 'kg', 'cm')
    const lbs = buildReferenceBands('weight', 'male', '2024-01-01', dates, 'lbs', 'cm')
    // lbs values are ~2.2x the kg values.
    expect(lbs[1].points[0].value).toBeGreaterThan(kg[1].points[0].value * 2)
  })

  it('returns [] for BMI when the child is under 2 across the range', () => {
    const bands = buildReferenceBands('bmi', 'male', '2024-06-01', dates, 'kg', 'cm')
    expect(bands).toEqual([])
  })

  it('returns [] with fewer than two dates', () => {
    expect(buildReferenceBands('weight', 'male', '2024-01-01', ['2025-01-01'], 'kg', 'cm')).toEqual([])
  })
})

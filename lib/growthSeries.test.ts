import { buildGrowthSeries, metricUnitLabel } from './growthSeries'
import { bmi, kgToLbs, cmToInches } from './utils'
import { Measurement } from '../types'

const M: Measurement[] = [
  { date: '2026-03-01', weight_kg: 16.0, height_cm: 100 },
  { date: '2026-01-01', weight_kg: 14.0 }, // no height
  { date: '2026-02-01', weight_kg: 15.0, height_cm: 98 },
]

describe('buildGrowthSeries', () => {
  it('returns weight points for every measurement, sorted ascending by date', () => {
    const s = buildGrowthSeries(M, 'weight', 'kg', 'cm')
    expect(s.map((p) => p.date)).toEqual(['2026-01-01', '2026-02-01', '2026-03-01'])
    expect(s.map((p) => p.value)).toEqual([14.0, 15.0, 16.0])
  })

  it('converts weight to lbs when requested', () => {
    const s = buildGrowthSeries(M, 'weight', 'lbs', 'cm')
    expect(s[0].value).toBe(kgToLbs(14.0))
  })

  it('skips measurements without a recorded height for the height metric', () => {
    const s = buildGrowthSeries(M, 'height', 'kg', 'cm')
    expect(s.map((p) => p.date)).toEqual(['2026-02-01', '2026-03-01'])
    expect(s.map((p) => p.value)).toEqual([98, 100])
  })

  it('converts height to inches when requested', () => {
    const s = buildGrowthSeries(M, 'height', 'kg', 'in')
    expect(s[0].value).toBe(cmToInches(98))
  })

  it('skips heightless measurements for bmi and matches bmi()', () => {
    const s = buildGrowthSeries(M, 'bmi', 'kg', 'cm')
    expect(s.map((p) => p.date)).toEqual(['2026-02-01', '2026-03-01'])
    expect(s[0].value).toBe(bmi(15.0, 98))
    expect(s[1].value).toBe(bmi(16.0, 100))
  })

  it('returns an empty series when no measurement qualifies', () => {
    const noHeight: Measurement[] = [{ date: '2026-01-01', weight_kg: 14 }]
    expect(buildGrowthSeries(noHeight, 'height', 'kg', 'cm')).toEqual([])
    expect(buildGrowthSeries(noHeight, 'bmi', 'kg', 'cm')).toEqual([])
  })
})

describe('metricUnitLabel', () => {
  it('reflects the selected units', () => {
    expect(metricUnitLabel('weight', 'lbs', 'cm')).toBe('lbs')
    expect(metricUnitLabel('weight', 'kg', 'cm')).toBe('kg')
    expect(metricUnitLabel('height', 'kg', 'in')).toBe('in')
    expect(metricUnitLabel('height', 'kg', 'cm')).toBe('cm')
    expect(metricUnitLabel('bmi', 'kg', 'cm')).toBe('BMI')
  })
})

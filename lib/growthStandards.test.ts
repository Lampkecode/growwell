import {
  zToPercentile,
  lmsZScore,
  weightForAgePercentile,
  bmiForAgePercentile,
  classifyBmiPercentile,
  ordinal,
} from './growthStandards'
import { BMI_FOR_AGE, WEIGHT_FOR_AGE } from '../data/growthLms'

describe('zToPercentile', () => {
  it('maps the median to the 50th percentile', () => {
    expect(zToPercentile(0)).toBe(50)
  })
  it('matches the normal distribution at ±1 SD', () => {
    expect(zToPercentile(1)).toBeCloseTo(84.1, 0)
    expect(zToPercentile(-1)).toBeCloseTo(15.9, 0)
  })
})

describe('lmsZScore', () => {
  it('gives z=0 when the value equals the median M', () => {
    expect(lmsZScore(16, { L: 1, M: 16, S: 0.1 })).toBe(0)
    expect(lmsZScore(16, { L: 0, M: 16, S: 0.1 })).toBe(0)
  })
})

describe('percentiles against the real CDC tables', () => {
  it('returns ~50th when a child is exactly at the median weight', () => {
    const [months, , M] = WEIGHT_FOR_AGE.male[40]
    expect(weightForAgePercentile(months, 'male', M)).toBeCloseTo(50, 0)
  })
  it('returns ~50th when BMI equals the median for age', () => {
    const [months, , M] = BMI_FOR_AGE.female[30]
    expect(bmiForAgePercentile(months, 'female', M)).toBeCloseTo(50, 0)
  })
  it('has no BMI-for-age below 2 years', () => {
    expect(bmiForAgePercentile(12, 'male', 17)).toBeNull()
  })
})

describe('classification & formatting', () => {
  it('classifies BMI percentiles into CDC categories', () => {
    expect(classifyBmiPercentile(3)).toBe('Underweight')
    expect(classifyBmiPercentile(50)).toBe('Healthy weight')
    expect(classifyBmiPercentile(90)).toBe('Overweight')
    expect(classifyBmiPercentile(97)).toBe('Obese')
  })
  it('formats ordinals', () => {
    expect(ordinal(1)).toBe('1st')
    expect(ordinal(2)).toBe('2nd')
    expect(ordinal(11)).toBe('11th')
    expect(ordinal(62)).toBe('62nd')
  })
})

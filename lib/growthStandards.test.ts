import {
  zToPercentile,
  lmsZScore,
  weightForAgePercentile,
  bmiForAgePercentile,
  classifyBmiPercentile,
  classifyAdultBmi,
  headCircForAgePercentile,
  ordinal,
  suggestedHealthyWeight,
} from './growthStandards'
import { BMI_FOR_AGE, WEIGHT_FOR_AGE } from '../data/growthLms'
import { WHO_WEIGHT_FOR_AGE, WHO_HEAD_CIRC_FOR_AGE } from '../data/whoLms'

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

describe('percentiles against the real reference tables', () => {
  it('returns ~50th at the WHO median weight for an infant (under 2)', () => {
    const [months, , M] = WHO_WEIGHT_FOR_AGE.male[6] // 6 months → WHO source
    expect(weightForAgePercentile(months, 'male', M)).toBeCloseTo(50, 0)
  })
  it('returns ~50th at the CDC median weight for a child (2+)', () => {
    const row = WEIGHT_FOR_AGE.male.find((r) => r[0] >= 60)! // ~5 years → CDC source
    expect(weightForAgePercentile(row[0], 'male', row[2])).toBeCloseTo(50, 0)
  })
  it('returns ~50th when BMI equals the median for age', () => {
    const [months, , M] = BMI_FOR_AGE.female[30]
    expect(bmiForAgePercentile(months, 'female', M)).toBeCloseTo(50, 0)
  })
  it('has no BMI-for-age below 2 years', () => {
    expect(bmiForAgePercentile(12, 'male', 17)).toBeNull()
  })

  it('returns ~50th at the WHO median head circumference (under 2)', () => {
    const [months, , M] = WHO_HEAD_CIRC_FOR_AGE.female[9] // 9 months
    expect(headCircForAgePercentile(months, 'female', M)).toBeCloseTo(50, 0)
  })

  it('has no head-circ percentile beyond 24 months', () => {
    expect(headCircForAgePercentile(30, 'male', 50)).toBeNull()
  })
})

describe('suggestedHealthyWeight', () => {
  it('returns a typical weight between the low and high bounds', () => {
    const s = suggestedHealthyWeight(48, 'female') // 4 years
    expect(s).not.toBeNull()
    if (s) {
      expect(s.low).toBeLessThan(s.typical)
      expect(s.typical).toBeLessThan(s.high)
      expect(s.typical).toBeGreaterThan(0)
    }
  })
  it('is null outside the standards range', () => {
    expect(suggestedHealthyWeight(300, 'male')).toBeNull() // beyond 20 years
  })
})

describe('classification & formatting', () => {
  it('classifies BMI percentiles into CDC categories', () => {
    expect(classifyBmiPercentile(3)).toBe('Underweight')
    expect(classifyBmiPercentile(50)).toBe('Healthy weight')
    expect(classifyBmiPercentile(90)).toBe('Overweight')
    expect(classifyBmiPercentile(97)).toBe('Obese')
  })

  it('classifies adult BMI into WHO categories', () => {
    expect(classifyAdultBmi(17)).toBe('Underweight')
    expect(classifyAdultBmi(22)).toBe('Healthy weight')
    expect(classifyAdultBmi(27)).toBe('Overweight')
    expect(classifyAdultBmi(32)).toBe('Obese')
  })
  it('formats ordinals', () => {
    expect(ordinal(1)).toBe('1st')
    expect(ordinal(2)).toBe('2nd')
    expect(ordinal(11)).toBe('11th')
    expect(ordinal(62)).toBe('62nd')
  })
})

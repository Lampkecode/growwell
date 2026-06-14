import {
  lbsToKg,
  kgToLbs,
  inchesToCm,
  cmToInches,
  bmi,
  describeAge,
  dateToString,
  formatWeight,
  formatHeight,
} from './utils'

describe('unit conversions', () => {
  it('converts pounds to kilograms', () => {
    expect(lbsToKg(10)).toBeCloseTo(4.54, 2)
  })
  it('converts kilograms to pounds', () => {
    expect(kgToLbs(10)).toBe(22)
    expect(kgToLbs(20)).toBe(44.1)
  })
  it('converts inches to centimetres', () => {
    expect(inchesToCm(10)).toBe(25.4)
  })
  it('converts centimetres to inches', () => {
    expect(cmToInches(2.54)).toBe(1)
    expect(cmToInches(94)).toBe(37)
  })
  it('formats weight in the preferred unit', () => {
    expect(formatWeight(10, 'kg')).toBe('10 kg')
    expect(formatWeight(10, 'lbs')).toBe('22 lbs')
  })
  it('formats height in the preferred unit', () => {
    expect(formatHeight(94, 'cm')).toBe('94 cm')
    expect(formatHeight(94, 'in')).toBe('37 in')
  })
})

describe('bmi', () => {
  it('computes kg/m² to one decimal', () => {
    expect(bmi(16, 100)).toBe(16)
    expect(bmi(13, 91)).toBe(15.7)
  })
})

describe('dateToString', () => {
  it('formats a date as YYYY-MM-DD', () => {
    expect(dateToString(new Date('2026-06-05T12:00:00'))).toBe('2026-06-05')
  })
})

describe('describeAge', () => {
  beforeAll(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-06-15T12:00:00'))
  })
  afterAll(() => jest.useRealTimers())

  it('describes infants in months', () => {
    expect(describeAge(new Date('2026-03-10'))).toBe('3 months old')
  })
  it('describes whole years', () => {
    expect(describeAge(new Date('2021-06-10'))).toBe('5 years old')
  })
  it('describes years and months', () => {
    expect(describeAge(new Date('2024-12-10'))).toBe('1y 6m old')
  })
})

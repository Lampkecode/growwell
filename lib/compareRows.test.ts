import { rowStats } from './compareRows'

describe('rowStats', () => {
  it('finds high/low and fractions relative to the max', () => {
    const r = rowStats(['200', '400', '300'])
    expect(r.high).toBe(1)
    expect(r.low).toBe(0)
    expect(r.fractions).toEqual([0.5, 1, 0.75])
  })

  it('parses the leading number from unit strings', () => {
    const r = rowStats(['12 g', '6 g', '24 g'])
    expect(r.high).toBe(2)
    expect(r.low).toBe(1)
    expect(r.fractions).toEqual([0.5, 0.25, 1])
  })

  it('treats non-numeric cells as zero and ignores them for high/low', () => {
    const r = rowStats(['—', '10', '5'])
    expect(r.fractions[0]).toBe(0)
    expect(r.high).toBe(1)
    expect(r.low).toBe(2)
  })

  it('suppresses high/low when disabled or all-equal, but still gives fractions', () => {
    expect(rowStats(['10', '20'], false).high).toBe(-1)
    const equal = rowStats(['10', '10'])
    expect(equal.high).toBe(-1)
    expect(equal.low).toBe(-1)
    expect(equal.fractions).toEqual([1, 1])
  })

  it('handles a single finite value (no standout, full bar)', () => {
    const r = rowStats(['5'])
    expect(r.high).toBe(-1)
    expect(r.fractions).toEqual([1])
  })
})

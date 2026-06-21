import { planFromSku, PREMIUM_SKU, PREMIUM_SIXMONTH_SKU, PREMIUM_ANNUAL_SKU } from './subscription'

describe('planFromSku', () => {
  it('maps the known product ids to their plan', () => {
    expect(planFromSku(PREMIUM_SKU)).toBe('monthly')
    expect(planFromSku(PREMIUM_SIXMONTH_SKU)).toBe('sixmonth')
    expect(planFromSku(PREMIUM_ANNUAL_SKU)).toBe('annual')
  })

  it('returns null for unknown or empty ids', () => {
    expect(planFromSku('some_other_product')).toBeNull()
    expect(planFromSku('')).toBeNull()
    expect(planFromSku(null)).toBeNull()
    expect(planFromSku(undefined)).toBeNull()
  })
})

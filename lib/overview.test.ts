import { buildAlerts, buildGrowthHighlights } from './overview'
import { Child, Measurement } from '../types'

function makeChild(over: Partial<Child> & { name: string }): Child {
  return {
    id: over.name.toLowerCase(),
    parent_id: 'local',
    birth_date: '2021-01-01', // ~5y in 2026 → BMI-for-age applies
    weight_kg: 18,
    height_cm: 110,
    sex: 'male',
    activity_level: 'moderate',
    allergens: [],
    measurements: [],
    created_at: '2026-01-01T00:00:00.000Z',
    ...over,
  }
}

const NOW = new Date('2026-06-14T15:00:00') // afternoon, past the food-nudge hour

describe('buildAlerts', () => {
  it('flags a child with no food logged in the afternoon', () => {
    const c = makeChild({ name: 'Mia', measurements: [{ date: '2026-06-10', weight_kg: 18, height_cm: 110 }] })
    const alerts = buildAlerts([c], new Set([c.id]), NOW)
    expect(alerts.some((a) => a.id === `log-${c.id}`)).toBe(true)
  })

  it('does not nag about unlogged food in the morning', () => {
    const morning = new Date('2026-06-14T08:00:00')
    const c = makeChild({ name: 'Mia', measurements: [{ date: '2026-06-10', weight_kg: 18, height_cm: 110 }] })
    const alerts = buildAlerts([c], new Set([c.id]), morning)
    expect(alerts.some((a) => a.id === `log-${c.id}`)).toBe(false)
  })

  it('does not flag a recently weighed child but does flag a stale one', () => {
    const fresh = makeChild({ name: 'Fresh', measurements: [{ date: '2026-06-01', weight_kg: 18, height_cm: 110 }] })
    const stale = makeChild({ name: 'Stale', measurements: [{ date: '2026-01-01', weight_kg: 18, height_cm: 110 }] })
    const alerts = buildAlerts([fresh, stale], new Set(), NOW)
    expect(alerts.some((a) => a.id === `weigh-${fresh.id}`)).toBe(false)
    expect(alerts.some((a) => a.id === `weigh-${stale.id}`)).toBe(true)
  })

  it('flags an out-of-range BMI percentile', () => {
    const heavy = makeChild({
      name: 'Heavy',
      weight_kg: 30,
      height_cm: 110, // BMI ~24.8 → well above 95th at age 5
      measurements: [{ date: '2026-06-10', weight_kg: 30, height_cm: 110 }],
    })
    const alerts = buildAlerts([heavy], new Set(), NOW)
    expect(alerts.some((a) => a.id === `bmi-${heavy.id}`)).toBe(true)
  })

  it('sorts warnings ahead of informational nudges, positives last', () => {
    const c = makeChild({
      name: 'Both',
      measurements: [{ date: '2026-01-01', weight_kg: 18, height_cm: 110 }], // stale → warn
    })
    const alerts = buildAlerts([c], new Set([c.id]), NOW) // also unlogged → info
    expect(alerts[0].severity).toBe('warn')
  })

  describe('today-status nudges', () => {
    const recent = (over: { name: string } & Partial<Child>) =>
      makeChild({ measurements: [{ date: '2026-06-10', weight_kg: 18, height_cm: 110 }], ...over })
    const status = (over: Partial<import('./overview').TodayStatus> = {}) =>
      new Map([['mia', { logged: true, water: 6, waterTarget: 6, sugarGrams: 0, sugarLimit: 25, ...over }]])

    it('flags being over the added-sugar limit', () => {
      const c = recent({ name: 'Mia' })
      const alerts = buildAlerts([c], new Set(), NOW, status({ sugarGrams: 40, sugarLimit: 25 }))
      expect(alerts.some((a) => a.id === 'sugar-mia' && a.severity === 'warn')).toBe(true)
    })

    it('nudges about no water only in the evening', () => {
      const c = recent({ name: 'Mia' })
      const noon = new Date('2026-06-14T11:00:00')
      const evening = new Date('2026-06-14T19:00:00')
      const s = () => status({ water: 0, waterTarget: 6 })
      expect(buildAlerts([c], new Set(), noon, s()).some((a) => a.id === 'water-mia')).toBe(false)
      expect(buildAlerts([c], new Set(), evening, s()).some((a) => a.id === 'water-mia')).toBe(true)
    })

    it('adds a positive note when the day is fully on track and nothing else flags', () => {
      const c = recent({ name: 'Mia' })
      const alerts = buildAlerts([c], new Set(), NOW, status())
      const good = alerts.find((a) => a.id === 'good-mia')
      expect(good?.severity).toBe('good')
      expect(alerts[alerts.length - 1].id).toBe('good-mia') // positives sort last
    })

    it('suppresses the positive note when something else needs attention', () => {
      const stale = recent({ name: 'Mia', measurements: [{ date: '2026-01-01', weight_kg: 18, height_cm: 110 }] })
      const alerts = buildAlerts([stale], new Set(), NOW, status())
      expect(alerts.some((a) => a.id === 'good-mia')).toBe(false)
      expect(alerts.some((a) => a.id === 'weigh-mia')).toBe(true)
    })
  })
})

describe('buildGrowthHighlights', () => {
  it('returns a numeric weight percentile per child', () => {
    const c = makeChild({ name: 'Ava', measurements: [{ date: '2026-06-10', weight_kg: 18, height_cm: 110 }] })
    const [h] = buildGrowthHighlights([c])
    expect(h.childId).toBe(c.id)
    expect(typeof h.percentile).toBe('number')
    expect(h.percentile).toBeGreaterThanOrEqual(0)
    expect(h.percentile).toBeLessThanOrEqual(100)
  })

  it('has no trend with fewer than two measurements', () => {
    const c = makeChild({ name: 'Solo', measurements: [{ date: '2026-06-10', weight_kg: 18 }] })
    expect(buildGrowthHighlights([c])[0].trend).toBeNull()
  })

  it('reports an upward trend when weight climbs the curve', () => {
    const ms: Measurement[] = [
      { date: '2026-05-01', weight_kg: 14 }, // low percentile
      { date: '2026-05-15', weight_kg: 22 }, // much higher
    ]
    const c = makeChild({ name: 'Climb', weight_kg: 22, measurements: ms })
    expect(buildGrowthHighlights([c])[0].trend).toBe('up')
  })

  it('reports flat when the percentile barely moves', () => {
    const ms: Measurement[] = [
      { date: '2026-05-01', weight_kg: 18.4 },
      { date: '2026-05-15', weight_kg: 18.5 },
    ]
    const c = makeChild({ name: 'Steady', weight_kg: 18.5, measurements: ms })
    expect(buildGrowthHighlights([c])[0].trend).toBe('flat')
  })
})

// Day-of-year (1–366) in local time. Used as a stable daily seed so rotating
// content (tip of the day, reminder copy) changes once a day, not per render.
export function dayOfYear(d: Date = new Date()): number {
  const start = new Date(d.getFullYear(), 0, 0)
  return Math.floor((d.getTime() - start.getTime()) / 86_400_000)
}

// Picks an item from a list by the day of year, so the choice is stable within a
// day and cycles through the list across days.
export function pickByDay<T>(items: T[], now: Date = new Date()): T {
  if (items.length === 0) throw new Error('pickByDay: empty list')
  return items[dayOfYear(now) % items.length]
}

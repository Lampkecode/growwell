// Pure helpers for the Compare grid. Each "row" is the per-profile values as
// display strings (e.g. "350", "12 g", "1.3 L", "85th pct", "—"); we parse the
// leading number to find the standout cells and each cell's size relative to the
// row's max, so the grid can both tint the high/low and draw relative bars.

export interface RowStats {
  high: number // index of the highest cell, or -1 when nothing to highlight
  low: number // index of the lowest cell, or -1
  fractions: number[] // per cell: value / row-max in 0..1 (0 if non-numeric / no max)
}

function leadingNumber(v: string): number {
  return parseFloat(v)
}

// `enabled` gates the high/low tint (off for a single profile); the fractions are
// always computed so bars can render regardless.
export function rowStats(values: string[], enabled = true): RowStats {
  const nums = values.map(leadingNumber)
  let max = -Infinity
  let min = Infinity
  let high = -1
  let low = -1
  let finite = 0
  nums.forEach((n, i) => {
    if (!Number.isFinite(n)) return
    finite++
    if (n > max) {
      max = n
      high = i
    }
    if (n < min) {
      min = n
      low = i
    }
  })

  const fractions = nums.map((n) => (Number.isFinite(n) && max > 0 ? Math.max(0, n / max) : 0))

  if (!enabled || finite < 2 || max === min) return { high: -1, low: -1, fractions }
  return { high, low, fractions }
}

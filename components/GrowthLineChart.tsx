import { useState } from 'react'
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import Svg, { Circle, Defs, Line, LinearGradient, Path, Polyline, Stop, Text as SvgText } from 'react-native-svg'
import { SeriesPoint } from '../lib/growthSeries'
import { ReferenceBand } from '../lib/growthReference'
import { colors } from '../lib/theme'

interface Props {
  points: SeriesPoint[] // assumed sorted ascending by date
  unitLabel: string
  color?: string // line/point colour (defaults to the positive accent green)
  bands?: ReferenceBand[] // CDC percentile reference curves drawn behind the line
  target?: number // optional weight goal, in display units — drawn as a dashed line
}

// Outer padding the chart sits inside: screen content (20) + card (18) per side.
const OUTER_PADDING = (20 + 18) * 2
const HEIGHT = 210
const PAD = { left: 38, right: 16, top: 18, bottom: 28 }

function shortDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function longDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function ms(iso: string): number {
  return new Date(`${iso}T00:00:00`).getTime()
}

// Trim a value for compact display (one decimal, no trailing .0).
function fmt(n: number): string {
  return (Math.round(n * 10) / 10).toString()
}

export default function GrowthLineChart({
  points,
  unitLabel,
  color = colors.accent,
  bands = [],
  target,
}: Props) {
  const { width: winWidth } = useWindowDimensions()
  const [selected, setSelected] = useState<number | null>(null)
  const [showBand, setShowBand] = useState(true) // toggled by the legend

  if (points.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>
          No readings for this metric yet. Log a measurement
          {unitLabel === 'cm' || unitLabel === 'in' ? ' with a height' : ''} to
          start tracking.
        </Text>
      </View>
    )
  }

  // A single reading can't show a trend, but the parent should still see the
  // value they recorded rather than an empty box.
  if (points.length === 1) {
    const p = points[0]
    return (
      <View style={styles.single}>
        <Text style={styles.singleValue}>
          {fmt(p.value)} {unitLabel}
        </Text>
        <Text style={styles.singleDate}>{longDate(p.date)}</Text>
        <Text style={styles.singleNote}>
          One reading so far — log another to see the trend.
        </Text>
      </View>
    )
  }

  const width = Math.max(260, winWidth - OUTER_PADDING)
  const plotW = width - PAD.left - PAD.right
  const plotH = HEIGHT - PAD.top - PAD.bottom

  const values = points.map((p) => p.value)
  // Reference bands share the y-axis so the child sits in the population range.
  const bandValues = bands.flatMap((b) => b.points.map((p) => p.value))
  // Keep the goal line on-screen by folding it into the y-range.
  const targetVals = target != null ? [target] : []
  let min = Math.min(...values, ...bandValues, ...targetVals)
  let max = Math.max(...values, ...bandValues, ...targetVals)
  const span = max - min || Math.max(1, max * 0.1)
  min -= span * 0.08
  max += span * 0.08
  const yRange = max - min

  const t0 = ms(points[0].date)
  const t1 = ms(points[points.length - 1].date)
  const tRange = t1 - t0 || 1

  const x = (p: SeriesPoint, i: number) =>
    points.length === 1 || tRange === 1
      ? PAD.left + (plotW * i) / Math.max(1, points.length - 1)
      : PAD.left + (plotW * (ms(p.date) - t0)) / tRange
  const xByDate = (iso: string) => PAD.left + (plotW * (ms(iso) - t0)) / tRange
  const y = (v: number) => PAD.top + plotH * (1 - (v - min) / yRange)

  const coords = points.map((p, i) => ({ px: x(p, i), py: y(p.value) }))
  const polyPoints = coords.map((c) => `${c.px},${c.py}`).join(' ')
  // Soft gradient fill under the child's own line (a "now playing" depth cue,
  // matching the home hero). Drawn faint so the reference bands still read.
  const baseY = PAD.top + plotH
  const areaD =
    `M ${coords[0].px},${coords[0].py} ` +
    coords
      .slice(1)
      .map((c) => `L ${c.px},${c.py} `)
      .join('') +
    `L ${coords[coords.length - 1].px},${baseY} L ${coords[0].px},${baseY} Z`

  // Three horizontal gridlines: min, mid, max of the (unpadded) value range.
  const gridValues = [max, (max + min) / 2, min]

  // X labels: first, last, and middle when there's room.
  const labelIdx = new Set<number>([0, points.length - 1])
  if (points.length >= 3) labelIdx.add(Math.floor((points.length - 1) / 2))

  const sel = selected != null ? coords[selected] : null
  const tipWidth = 132
  const tipLeft = sel ? Math.min(Math.max(sel.px - tipWidth / 2, 4), width - tipWidth - 4) : 0

  const hasBands = bands.length > 0
  // Show each reading's value next to its dot when there are only a few, so the
  // numbers are legible at a glance; with many readings that would be clutter.
  const showValueLabels = points.length <= 7

  // Faint "healthy corridor" filled between the 3rd and 97th percentile curves,
  // so the child's line is clearly read as sitting inside the normal range.
  const band3 = bands.find((b) => b.percentile === 3)
  const band97 = bands.find((b) => b.percentile === 97)
  const rangeFill =
    band3 && band97
      ? `M ${band97.points.map((p) => `${xByDate(p.date)},${y(p.value)}`).join(' L ')} ` +
        `L ${[...band3.points].reverse().map((p) => `${xByDate(p.date)},${y(p.value)}`).join(' L ')} Z`
      : null

  const first = points[0]
  const last = points[points.length - 1]
  const delta = Math.round((last.value - first.value) * 10) / 10
  const a11yLabel =
    `Trend chart. Latest ${fmt(last.value)} ${unitLabel} on ${longDate(last.date)}. ` +
    `${delta >= 0 ? 'Up' : 'Down'} ${fmt(Math.abs(delta))} ${unitLabel} since ${longDate(first.date)}.` +
    (hasBands ? ' Shown against the CDC 3rd to 97th percentile range.' : '')

  return (
    <View style={{ width }} accessible accessibilityLabel={a11yLabel}>
      <Svg width={width} height={HEIGHT}>
        <Defs>
          <LinearGradient id="chartArea" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0.18} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>

        {gridValues.map((gv, i) => {
          const gy = y(gv)
          return (
            <Line
              key={`g${i}`}
              x1={PAD.left}
              y1={gy}
              x2={width - PAD.right}
              y2={gy}
              stroke={colors.border}
              strokeWidth={1}
              strokeOpacity={0.45}
            />
          )
        })}

        {/* Healthy corridor: faint fill between the 3rd and 97th percentile.
            Toggled via the legend; the median + line stay either way. */}
        {showBand && rangeFill && <Path d={rangeFill} fill={colors.success} fillOpacity={0.1} />}

        {/* Gradient area under the child's line (behind the bands + line). */}
        <Path d={areaD} fill="url(#chartArea)" />

        {/* CDC percentile reference curves: the 50th median always; the 3rd & 97th
            corridor edges only when the band is shown. */}
        {bands
          .filter((b) => showBand || b.percentile === 50)
          .map((band) => {
          const isMedian = band.percentile === 50
          const pts = band.points.map((p) => `${xByDate(p.date)},${y(p.value)}`).join(' ')
          return (
            <Polyline
              key={`band${band.percentile}`}
              points={pts}
              fill="none"
              stroke={isMedian ? colors.borderStrong : colors.success}
              strokeOpacity={isMedian ? 1 : 0.55}
              strokeWidth={isMedian ? 1.5 : 1}
              strokeDasharray={isMedian ? [5, 4] : undefined}
              strokeLinejoin="round"
            />
          )
        })}
        {gridValues.map((gv, i) => (
          <SvgText
            key={`gl${i}`}
            x={PAD.left - 6}
            y={y(gv) + 4}
            fontSize={10}
            fill={colors.textMuted}
            textAnchor="end"
          >
            {fmt(gv)}
          </SvgText>
        ))}

        {/* Weight goal — a dashed coral line across the plot. */}
        {target != null ? (
          <>
            <Line
              x1={PAD.left}
              y1={y(target)}
              x2={width - PAD.right}
              y2={y(target)}
              stroke={colors.pop}
              strokeWidth={1.5}
              strokeDasharray={[5, 4]}
            />
            <SvgText x={PAD.left + 3} y={y(target) - 4} fontSize={10} fontWeight="bold" fill={colors.pop}>
              Goal {fmt(target)} {unitLabel}
            </SvgText>
          </>
        ) : null}

        <Polyline
          points={polyPoints}
          fill="none"
          stroke={color}
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {coords.map((c, i) => {
          const active = selected === i
          return (
            <Circle
              key={`pt${i}`}
              cx={c.px}
              cy={c.py}
              r={active ? 7 : 4.5}
              fill={active ? color : '#FFFFFF'}
              stroke={color}
              strokeWidth={2}
            />
          )
        })}

        {/* Each reading's value above its dot (only when few, to stay legible). */}
        {showValueLabels &&
          coords.map((c, i) => (
            <SvgText
              key={`vl${i}`}
              x={c.px}
              y={Math.max(11, c.py - 10)}
              fontSize={10}
              fontWeight="bold"
              fill={color}
              textAnchor="middle"
            >
              {fmt(points[i].value)}
            </SvgText>
          ))}

        {/* Enlarged transparent hit targets for easy tapping. */}
        {coords.map((c, i) => (
          <Circle
            key={`hit${i}`}
            cx={c.px}
            cy={c.py}
            r={16}
            fill="transparent"
            onPress={() => setSelected((cur) => (cur === i ? null : i))}
          />
        ))}

        {points.map((p, i) =>
          labelIdx.has(i) ? (
            <SvgText
              key={`xl${i}`}
              x={coords[i].px}
              y={HEIGHT - 8}
              fontSize={10}
              fill={colors.textMuted}
              textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}
            >
              {shortDate(p.date)}
            </SvgText>
          ) : null
        )}
      </Svg>

      {sel && selected != null && (
        <View style={[styles.tooltip, { left: tipLeft, width: tipWidth }]}>
          <Text style={styles.tipDate}>{longDate(points[selected].date)}</Text>
          <Text style={styles.tipValue}>
            {fmt(points[selected].value)} {unitLabel}
          </Text>
        </View>
      )}

      {hasBands && (
        <Pressable
          style={styles.legendRow}
          onPress={() => setShowBand((v) => !v)}
          accessibilityRole="switch"
          accessibilityState={{ checked: showBand }}
          accessibilityLabel="Toggle the healthy range band"
        >
          <View style={[styles.legendBand, !showBand && styles.legendBandOff]} />
          <Text style={styles.legendText}>Healthy range (3rd–97th percentile)</Text>
          <Ionicons
            name={showBand ? 'eye-outline' : 'eye-off-outline'}
            size={15}
            color={colors.textMuted}
          />
        </Pressable>
      )}
      <Text style={styles.hint}>
        {hasBands
          ? 'The middle dashed line is the 50th percentile. Tap a point for its value.'
          : 'Tap a point to see its value.'}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  empty: {
    backgroundColor: colors.primarySofter,
    borderRadius: 12,
    padding: 14,
  },
  emptyText: { fontSize: 13, color: colors.text, lineHeight: 19 },
  single: {
    backgroundColor: colors.primarySofter,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  singleValue: { fontSize: 26, fontWeight: '800', color: colors.primary },
  singleDate: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  singleNote: { fontSize: 12, color: colors.textFaint, marginTop: 8, textAlign: 'center' },
  tooltip: {
    position: 'absolute',
    top: 0,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  tipDate: { color: colors.textMuted, fontSize: 11 },
  tipValue: { color: colors.text, fontSize: 15, fontWeight: '800', marginTop: 1 },
  hint: { fontSize: 11, color: colors.textFaint, marginTop: 4, textAlign: 'center' },
  legendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 8 },
  legendBand: {
    width: 18,
    height: 11,
    borderRadius: 3,
    backgroundColor: colors.success + '22',
    borderWidth: 1,
    borderColor: colors.success + '88',
  },
  legendBandOff: {
    backgroundColor: 'transparent',
    borderColor: colors.textFaint,
  },
  legendText: { fontSize: 11, color: colors.textMuted },
})

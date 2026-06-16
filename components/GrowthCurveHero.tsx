import { useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg'
import Display from './Display'
import { colors } from '../lib/theme'

const AnimatedPath = Animated.createAnimatedComponent(Path)

export interface CurveNode {
  x: number // 0..1 horizontal position (left→right)
  y: number // 0..1 vertical position (0 = bottom, 1 = top)
  topLabel?: string // e.g. percentile numeral, drawn above the dot
  bottomLabel?: string // e.g. child name, drawn below the dot
  emphasis?: boolean // larger dot (the focused child)
}

interface Props {
  nodes: CurveNode[] // assumed already ordered by x
  height?: number
  lineColor?: string // the signature curve colour
  dotColor?: string // dot fill
  labelColor?: string // text colour for labels
  onLayoutWidth: number // measured width the hero gives us
  connect?: boolean // draw the spline through the dots (a real series) vs. dots only
  referenceY?: number // 0..1: draw a dashed reference line (e.g. the 50th percentile)
  referenceLabel?: string // small caption at the reference line (e.g. "50th")
}

const PAD = { left: 24, right: 24, top: 30, bottom: 28 }

// Catmull-Rom sampled into a dense polyline — gives a smooth curve AND an
// accurate length for the stroke-draw animation (no native path measuring).
function sampleSpline(pts: { x: number; y: number }[], perSeg = 22): { x: number; y: number }[] {
  if (pts.length < 2) return pts
  const ext = [pts[0], ...pts, pts[pts.length - 1]]
  const out: { x: number; y: number }[] = []
  for (let i = 1; i < ext.length - 2; i++) {
    const p0 = ext[i - 1]
    const p1 = ext[i]
    const p2 = ext[i + 1]
    const p3 = ext[i + 2]
    for (let s = 0; s < perSeg; s++) {
      const t = s / perSeg
      const t2 = t * t
      const t3 = t2 * t
      out.push({
        x:
          0.5 *
          (2 * p1.x +
            (-p0.x + p2.x) * t +
            (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
            (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y:
          0.5 *
          (2 * p1.y +
            (-p0.y + p2.y) * t +
            (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
            (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      })
    }
  }
  out.push(pts[pts.length - 1])
  return out
}

function polyLength(pts: { x: number; y: number }[]): number {
  let len = 0
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)
  }
  return len
}

// The signature "Growth Line": a smooth curve drawn through the given nodes
// with labelled dots, animating in as a stroke on mount. Pure-render — the
// caller maps its data (children by percentile, or one child's trajectory)
// into normalized 0..1 nodes.
export default function GrowthCurveHero({
  nodes,
  height = 188,
  lineColor = colors.pop,
  dotColor = colors.onInk,
  labelColor = colors.onInk,
  onLayoutWidth,
  connect = true,
  referenceY,
  referenceLabel,
}: Props) {
  const draw = useRef(new Animated.Value(0)).current
  const [reduceMotion, setReduceMotion] = useState(false)

  const width = onLayoutWidth
  const plotW = Math.max(1, width - PAD.left - PAD.right)
  const plotH = Math.max(1, height - PAD.top - PAD.bottom)

  const toPx = (n: CurveNode) => ({
    x: PAD.left + n.x * plotW,
    y: PAD.top + (1 - n.y) * plotH,
  })

  const pxNodes = nodes.map(toPx)
  const refPxY = referenceY != null ? PAD.top + (1 - referenceY) * plotH : null
  const samples = sampleSpline(pxNodes)
  const pathD = samples.length
    ? 'M ' + samples.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')
    : ''
  const length = polyLength(samples) || 1
  // Area fill closes the curve down to the baseline for subtle depth.
  const areaD =
    samples.length && pathD
      ? `${pathD} L ${samples[samples.length - 1].x.toFixed(1)} ${height - PAD.bottom} L ${samples[0].x.toFixed(1)} ${height - PAD.bottom} Z`
      : ''

  useEffect(() => {
    let active = true
    AccessibilityInfo.isReduceMotionEnabled().then((on) => {
      if (!active) return
      setReduceMotion(on)
      if (on) {
        draw.setValue(1)
      } else {
        draw.setValue(0)
        Animated.timing(draw, {
          toValue: 1,
          duration: 1100,
          useNativeDriver: false,
        }).start()
      }
    })
    return () => {
      active = false
    }
  }, [draw, pathD])

  const dashOffset = draw.interpolate({ inputRange: [0, 1], outputRange: [length, 0] })

  if (width <= 0 || nodes.length === 0) {
    return <View style={{ height }} />
  }

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="growthArea" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={lineColor} stopOpacity={0.22} />
            <Stop offset="1" stopColor={lineColor} stopOpacity={0} />
          </LinearGradient>
        </Defs>

        {refPxY != null ? (
          <Line
            x1={PAD.left}
            y1={refPxY}
            x2={width - PAD.right}
            y2={refPxY}
            stroke={labelColor}
            strokeWidth={1}
            strokeOpacity={0.28}
            strokeDasharray={[4, 5]}
          />
        ) : null}

        {connect && areaD ? <Path d={areaD} fill="url(#growthArea)" /> : null}

        {connect && pathD ? (
          <AnimatedPath
            d={pathD}
            fill="none"
            stroke={lineColor}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={[length, length]}
            strokeDashoffset={reduceMotion ? 0 : dashOffset}
          />
        ) : null}

        {pxNodes.map((p, i) => (
          <Circle
            key={`dot-${i}`}
            cx={p.x}
            cy={p.y}
            r={nodes[i].emphasis ? 7 : 5}
            fill={dotColor}
            stroke={lineColor}
            strokeWidth={nodes[i].emphasis ? 3 : 2.5}
          />
        ))}
      </Svg>

      {refPxY != null && referenceLabel ? (
        <View style={[styles.refLabel, { top: refPxY - 8 }]} pointerEvents="none">
          <Text style={[styles.refLabelText, { color: labelColor }]}>{referenceLabel}</Text>
        </View>
      ) : null}

      {/* Labels as RN overlay so they use Fraunces/Hanken, not SvgText. */}
      {pxNodes.map((p, i) => {
        const node = nodes[i]
        return (
          <View key={`lbl-${i}`} pointerEvents="none">
            {node.topLabel ? (
              <View style={[styles.labelWrap, { left: p.x - 40, top: p.y - 38, width: 80 }]}>
                <Display variant="headline" weight="semibold" tabular color={labelColor} style={styles.topLabel}>
                  {node.topLabel}
                </Display>
              </View>
            ) : null}
            {node.bottomLabel ? (
              <View style={[styles.labelWrap, { left: p.x - 40, top: p.y + 10, width: 80 }]}>
                <Text style={[styles.bottomLabel, { color: labelColor }]} numberOfLines={1}>
                  {node.bottomLabel}
                </Text>
              </View>
            ) : null}
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  labelWrap: { position: 'absolute', alignItems: 'center' },
  topLabel: { fontSize: 18, lineHeight: 22 },
  bottomLabel: { fontSize: 12, fontWeight: '700', opacity: 0.85 },
  refLabel: { position: 'absolute', right: 6 },
  refLabelText: { fontSize: 10, fontWeight: '700', opacity: 0.5, letterSpacing: 0.3 },
})

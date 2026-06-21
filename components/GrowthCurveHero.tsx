import { useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { Ionicons } from '@expo/vector-icons'
import Display from './Display'
import { colors, sparkGradient } from '../lib/theme'

const AnimatedPath = Animated.createAnimatedComponent(Path)
const AnimatedCircle = Animated.createAnimatedComponent(Circle)

export interface CurveNode {
  x: number // 0..1 horizontal position (left→right)
  y: number // 0..1 vertical position (0 = bottom, 1 = top)
  topLabel?: string // e.g. percentile numeral, drawn above the dot
  bottomLabel?: string // e.g. child name, drawn below the dot
  emphasis?: boolean // larger dot (the focused child)
  // Interaction (used when the hero is `interactive`): tapping a dot reveals a
  // callout with this title/subtitle; tapping the callout fires onNodePress.
  calloutTitle?: string
  calloutSubtitle?: string
  childId?: string // who this node points at, for the caller's navigation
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
  interactive?: boolean // enable tap-to-select dots + detail callouts
  onNodePress?: (node: CurveNode, index: number) => void // callout tapped (caller navigates)
  glow?: boolean // the signature treatment: coral→amber lit stroke (one per screen)
}

const PAD = { left: 24, right: 24, top: 30, bottom: 28 }
// Width of a label box; labels are clamped to stay fully inside the component.
const LABEL_W = 80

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
  interactive = false,
  onNodePress,
  glow = false,
}: Props) {
  const strokePaint = glow ? 'url(#growthStroke)' : lineColor
  const draw = useRef(new Animated.Value(0)).current
  const [reduceMotion, setReduceMotion] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)

  // One entrance driver per dot, so they pop in staggered after the line draws.
  const dots = useRef<Animated.Value[]>([])
  if (dots.current.length !== nodes.length) {
    dots.current = nodes.map((_, i) => dots.current[i] ?? new Animated.Value(0))
  }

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
      const ds = dots.current
      if (on) {
        draw.setValue(1)
        ds.forEach((v) => v.setValue(1))
      } else {
        draw.setValue(0)
        ds.forEach((v) => v.setValue(0))
        Animated.timing(draw, {
          toValue: 1,
          duration: 1100,
          useNativeDriver: false,
        }).start()
        // The dots pop in once the line is mostly drawn, left→right.
        Animated.sequence([
          Animated.delay(500),
          Animated.stagger(
            70,
            ds.map((v) => Animated.spring(v, { toValue: 1, useNativeDriver: false, friction: 5, tension: 90 }))
          ),
        ]).start()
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

  // Guard the selection against data that changed under it.
  const sel = interactive && selected != null && selected < nodes.length ? selected : null

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="growthArea" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={lineColor} stopOpacity={0.22} />
            <Stop offset="1" stopColor={lineColor} stopOpacity={0} />
          </LinearGradient>
          {/* The signature spark: coral warmed toward amber, left→right. */}
          <LinearGradient id="growthStroke" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={sparkGradient[0]} />
            <Stop offset="1" stopColor={sparkGradient[1]} />
          </LinearGradient>
        </Defs>

        {/* Tap-away target to clear the selection (sits beneath the dots). */}
        {interactive ? (
          <Rect
            x={0}
            y={0}
            width={width}
            height={height}
            fill="transparent"
            onPress={() => setSelected(null)}
          />
        ) : null}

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
            stroke={strokePaint}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={[length, length]}
            strokeDashoffset={reduceMotion ? 0 : dashOffset}
          />
        ) : null}

        {pxNodes.map((p, i) => {
          const isSel = sel === i
          const targetR = isSel ? 8 : nodes[i].emphasis ? 7 : 5
          const enter = dots.current[i] ?? draw
          return (
            <AnimatedCircle
              key={`dot-${i}`}
              cx={p.x}
              cy={p.y}
              r={enter.interpolate({ inputRange: [0, 1], outputRange: [0, targetR] })}
              opacity={enter}
              fill={isSel ? lineColor : dotColor}
              stroke={lineColor}
              strokeWidth={isSel || nodes[i].emphasis ? 3 : 2.5}
            />
          )
        })}

        {/* Enlarged transparent hit targets for easy tapping. */}
        {interactive
          ? pxNodes.map((p, i) => (
              <Circle
                key={`hit-${i}`}
                cx={p.x}
                cy={p.y}
                r={18}
                fill="transparent"
                onPress={() => setSelected((cur) => (cur === i ? null : i))}
              />
            ))
          : null}
      </Svg>

      {refPxY != null && referenceLabel ? (
        <View style={[styles.refLabel, { top: refPxY - 8 }]} pointerEvents="none">
          <Text style={[styles.refLabelText, { color: labelColor }]}>{referenceLabel}</Text>
        </View>
      ) : null}

      {/* Labels as RN overlay so they use Fraunces/Hanken, not SvgText. The
          selected dot hides its labels — the callout takes their place. */}
      {pxNodes.map((p, i) => {
        const node = nodes[i]
        if (sel === i) return null
        // Keep labels fully inside the box — centred on the dot, but nudged in
        // at the edges so an end dot's number never clips.
        const left = Math.min(Math.max(p.x - LABEL_W / 2, 2), width - LABEL_W - 2)
        return (
          <View key={`lbl-${i}`} style={StyleSheet.absoluteFill} pointerEvents="none">
            {node.topLabel ? (
              <View style={[styles.labelWrap, { left, top: Math.max(2, p.y - 38), width: LABEL_W }]}>
                <Display variant="headline" weight="semibold" tabular color={labelColor} style={styles.topLabel}>
                  {node.topLabel}
                </Display>
              </View>
            ) : null}
            {node.bottomLabel ? (
              <View style={[styles.labelWrap, { left, top: Math.min(p.y + 10, height - 20), width: LABEL_W }]}>
                <Text style={[styles.bottomLabel, { color: labelColor }]} numberOfLines={1}>
                  {node.bottomLabel}
                </Text>
              </View>
            ) : null}
          </View>
        )
      })}

      {/* Detail callout for the selected dot — a card popover that, when tapped,
          fires onNodePress so the caller can navigate. */}
      {sel != null && nodes[sel].calloutTitle
        ? (() => {
            const p = pxNodes[sel]
            const node = nodes[sel]
            const cw = 168
            const ch = 64
            const left = Math.min(Math.max(p.x - cw / 2, 4), width - cw - 4)
            const below = p.y + 14 + ch <= height
            const top = below ? p.y + 14 : Math.max(2, p.y - ch - 12)
            const navigable = node.childId != null && onNodePress != null
            return (
              <Pressable
                style={[styles.callout, { left, top, width: cw }]}
                onPress={() => onNodePress?.(node, sel)}
                disabled={!navigable}
                accessibilityRole={navigable ? 'button' : 'text'}
                accessibilityLabel={
                  `${node.calloutTitle}` +
                  (node.calloutSubtitle ? `, ${node.calloutSubtitle}` : '') +
                  (navigable ? '. Opens growth chart.' : '')
                }
              >
                <Text style={styles.calloutTitle} numberOfLines={1}>
                  {node.calloutTitle}
                </Text>
                {node.calloutSubtitle ? (
                  <Text style={styles.calloutSub} numberOfLines={1}>
                    {node.calloutSubtitle}
                  </Text>
                ) : null}
                {navigable ? (
                  <View style={styles.calloutCta}>
                    <Text style={styles.calloutCtaText}>View growth</Text>
                    <Ionicons name="chevron-forward" size={12} color={colors.pop} />
                  </View>
                ) : null}
              </Pressable>
            )
          })()
        : null}
    </View>
  )
}

const styles = StyleSheet.create({
  labelWrap: { position: 'absolute', alignItems: 'center' },
  topLabel: { fontSize: 18, lineHeight: 26, paddingBottom: 2 },
  bottomLabel: { fontSize: 12, fontWeight: '700', opacity: 0.85 },
  refLabel: { position: 'absolute', right: 6 },
  refLabelText: { fontSize: 10, fontWeight: '700', opacity: 0.5, letterSpacing: 0.3 },
  callout: {
    position: 'absolute',
    backgroundColor: colors.surfaceAlt,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  calloutTitle: { color: colors.text, fontSize: 14, fontWeight: '800' },
  calloutSub: { color: colors.textMuted, fontSize: 12, marginTop: 1 },
  calloutCta: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 4 },
  calloutCtaText: { color: colors.pop, fontSize: 12, fontWeight: '700' },
})

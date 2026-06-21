import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { Pressable, Text } from 'react-native'
import { brandGradient, colors, radius, space } from '../lib/theme'
import Display from './Display'
import TickLabel from './TickLabel'

interface Props {
  /** Ruler-tick eyebrow (uppercase) — the section name. */
  eyebrow: string
  /** Bricolage headline — the screen's human sentence. */
  title: string
  /** Optional one-line sub under the headline. */
  sub?: string
  /** The screen's one data object (a curve, ring, stat row) — rendered below. */
  children?: React.ReactNode
  /** Optional trailing tap (chevron) — e.g. open an overview. */
  onPressTitle?: () => void
  /** Ambient time-of-day tint glow (matches the home hero). */
  glowTint?: string
  compact?: boolean
  style?: StyleProp<ViewStyle>
}

// The "now-playing" header — a gradient ink band carrying the eyebrow, a
// Bricolage headline, and (optionally) the screen's single data object. Brings
// the home hero's language to every screen so they read as one family.
export default function ScreenHero({
  eyebrow,
  title,
  sub,
  children,
  onPressTitle,
  glowTint,
  compact = false,
  style,
}: Props) {
  const Heading = (
    <Display variant={compact ? 'headline' : 'l'} weight="bold" color={colors.onInk} style={styles.title}>
      {title}
    </Display>
  )
  return (
    <LinearGradient
      colors={[...brandGradient]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.hero, compact && styles.heroCompact, style]}
    >
      {glowTint && <View pointerEvents="none" style={[styles.glow, { backgroundColor: glowTint }]} />}
      <TickLabel tone={colors.accent}>{eyebrow}</TickLabel>
      {onPressTitle ? (
        <Pressable
          style={styles.titleRow}
          onPress={onPressTitle}
          accessibilityRole="button"
          accessibilityLabel={title}
        >
          {Heading}
          <Ionicons name="chevron-forward" size={20} color={colors.onInkMuted} />
        </Pressable>
      ) : (
        Heading
      )}
      {!!sub && <Text style={styles.sub}>{sub}</Text>}
      {children ? <View style={styles.body}>{children}</View> : null}
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.inkVerdant,
    borderRadius: radius.xl,
    paddingTop: space.xl,
    paddingHorizontal: space.xl,
    paddingBottom: space.lg,
    marginBottom: space.lg,
    overflow: 'hidden',
  },
  heroCompact: { paddingTop: space.lg, paddingBottom: space.md },
  glow: {
    position: 'absolute',
    top: -55,
    right: -45,
    width: 180,
    height: 180,
    borderRadius: 90,
    opacity: 0.14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  title: { flexShrink: 1, marginTop: 2 },
  sub: { color: colors.onInkMuted, fontSize: 13, lineHeight: 18, marginTop: 4 },
  body: { marginTop: space.sm },
})

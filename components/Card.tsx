import { useRef } from 'react'
import {
  AccessibilityRole,
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native'
import { colors, radius, shadow } from '../lib/theme'

interface Props {
  children: React.ReactNode
  /** Tap target — when set, the card presses with a subtle scale. */
  onPress?: () => void
  onLongPress?: () => void
  /** Background tint; defaults to the standard surface. */
  tone?: string
  /** Drop the 1px top inner-light hairline (on by default for layered depth). */
  flat?: boolean
  style?: StyleProp<ViewStyle>
  accessibilityRole?: AccessibilityRole
  accessibilityLabel?: string
}

// The one content card. A single source of truth for the layered-glass look on
// the dark field: surface fill, a hairline outline, and a faint top inner-light
// edge that catches the eye the way Spotify/Discord panels do on dark. Pressable
// cards get a quiet 0.98 press-scale so content feels tappable, not static.
export default function Card({
  children,
  onPress,
  onLongPress,
  tone,
  flat = false,
  style,
  accessibilityRole,
  accessibilityLabel,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current
  const spring = (to: number) =>
    Animated.spring(scale, { toValue: to, useNativeDriver: true, speed: 40, bounciness: 0 }).start()

  const body = (
    <View style={[styles.card, tone ? { backgroundColor: tone } : null, style]}>
      {!flat && <View pointerEvents="none" style={styles.topLight} />}
      {children}
    </View>
  )

  if (!onPress && !onLongPress) return body

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={() => spring(0.98)}
        onPressOut={() => spring(1)}
        accessibilityRole={accessibilityRole ?? 'button'}
        accessibilityLabel={accessibilityLabel}
      >
        {body}
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
    overflow: 'hidden',
    ...shadow,
  },
  // A 1px lighter edge along the top — the layered-glass "inner light" that gives
  // the card depth on the dark field without a heavy shadow.
  topLight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.borderStrong,
    opacity: 0.6,
  },
})

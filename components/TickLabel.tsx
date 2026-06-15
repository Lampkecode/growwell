import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native'
import { colors, space } from '../lib/theme'

interface Props {
  children: string
  /** Colour of the tick + label. Defaults to the muted body tone. */
  tone?: string
  style?: StyleProp<ViewStyle>
}

// A ruler-tick eyebrow — a short measure-mark followed by an uppercase label.
// Echoes the height-on-the-doorframe ritual and replaces plain section titles.
export default function TickLabel({ children, tone = colors.textMuted, style }: Props) {
  return (
    <View style={[styles.row, style]} accessibilityRole="header">
      <View style={[styles.tick, { backgroundColor: tone }]} />
      <Text style={[styles.label, { color: tone }]}>{children}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginBottom: space.md,
  },
  tick: {
    width: 14,
    height: 2,
    borderRadius: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
})

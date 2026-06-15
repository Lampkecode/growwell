import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native'
import Display from './Display'
import { colors, space } from '../lib/theme'

interface Props {
  /** The big figure, e.g. "72" or "72ND". */
  value: string
  /** Small caption under/after the figure, e.g. "pctl · weight". */
  label?: string
  variant?: 'xl' | 'l'
  color?: string
  labelColor?: string
  align?: 'flex-start' | 'center'
  style?: StyleProp<ViewStyle>
}

// A big Fraunces figure with a small Hanken caption — the way percentiles,
// ages, and key metrics get stated with confidence across the hero surfaces.
export default function StatNumeral({
  value,
  label,
  variant = 'l',
  color = colors.text,
  labelColor = colors.textMuted,
  align = 'flex-start',
  style,
}: Props) {
  return (
    <View style={[{ alignItems: align }, style]}>
      <Display variant={variant} weight="semibold" tabular color={color}>
        {value}
      </Display>
      {label ? <Text style={[styles.label, { color: labelColor }]}>{label}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  label: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.3,
    marginTop: space.xs,
    textTransform: 'uppercase',
  },
})

import { StyleProp, Text, TextStyle } from 'react-native'
import { FONT_FAMILY } from '../lib/fonts'
import { type as typeScale } from '../lib/theme'

type Variant = 'xl' | 'l' | 'headline'

interface Props {
  children: React.ReactNode
  variant?: Variant
  /** Use lining tabular figures — for numerals that should align in columns. */
  tabular?: boolean
  /** Shave tracking — for big hero numerals so they read set, not spaced. */
  tight?: boolean
  color?: string
  weight?: 'regular' | 'semibold' | 'bold' | 'black'
  style?: StyleProp<TextStyle>
  numberOfLines?: number
  accessibilityLabel?: string
}

const SIZE: Record<Variant, { fontSize: number; lineHeight: number }> = {
  xl: typeScale.displayXL,
  l: typeScale.displayL,
  headline: typeScale.headline,
}

const FAMILY = {
  regular: FONT_FAMILY.display,
  semibold: FONT_FAMILY.displaySemibold,
  bold: FONT_FAMILY.displayBold,
  black: FONT_FAMILY.displayBlack,
}

// Bricolage Grotesque display text — the characterful counterpoint to Hanken
// body. Reserved for hero headlines and big numerals; never sets body copy. The
// global Hanken patch (applyGlobalFont) is bypassed because we set fontFamily
// explicitly. `tight` shaves tracking on the big numerals so they feel set, not
// spaced.
export default function Display({
  children,
  variant = 'headline',
  tabular = false,
  tight = false,
  color,
  weight = 'semibold',
  style,
  numberOfLines,
  accessibilityLabel,
}: Props) {
  return (
    <Text
      numberOfLines={numberOfLines}
      accessibilityLabel={accessibilityLabel}
      style={[
        SIZE[variant],
        { fontFamily: FAMILY[weight] },
        color ? { color } : null,
        tabular ? { fontVariant: ['tabular-nums'] } : null,
        tight ? { letterSpacing: -0.5 } : null,
        style,
      ]}
    >
      {children}
    </Text>
  )
}

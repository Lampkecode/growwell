import { StyleProp, Text, TextStyle } from 'react-native'
import { FONT_FAMILY } from '../lib/fonts'
import { type as typeScale } from '../lib/theme'

type Variant = 'xl' | 'l' | 'headline'

interface Props {
  children: React.ReactNode
  variant?: Variant
  /** Use lining tabular figures — for numerals that should align in columns. */
  tabular?: boolean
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

// Fraunces display text — the serif counterpoint to Hanken body. Reserved for
// hero headlines and big numerals; never sets body copy. The global Hanken
// patch (applyGlobalFont) is bypassed because we set fontFamily explicitly.
export default function Display({
  children,
  variant = 'headline',
  tabular = false,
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
        style,
      ]}
    >
      {children}
    </Text>
  )
}

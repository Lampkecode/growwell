import Svg, { Circle, Path } from 'react-native-svg'
import { colors } from '../lib/theme'

// The GrowWell sprout: a verdant stem + leaf and a coral leaf + seed — the
// brand "Verdant & Coral" duo. Colours come from theme tokens so the mark stays
// in sync with the palette. Pass `size` for square dimensions.
export default function Logo({ size = 96 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240" accessibilityRole="image" accessibilityLabel="GrowWell logo">
      <Path
        d="M120 206 C114 172 114 150 120 118"
        fill="none"
        stroke={colors.primary}
        strokeWidth={13}
        strokeLinecap="round"
      />
      <Path d="M120 156 C92 150 64 126 46 92 C82 104 110 124 120 156 Z" fill={colors.primary} />
      <Path d="M120 130 C150 122 182 96 200 58 C160 70 132 96 120 130 Z" fill={colors.pop} />
      <Circle cx={120} cy={203} r={9} fill={colors.pop} />
    </Svg>
  )
}

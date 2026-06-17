import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg'
import { colors } from '../lib/theme'

// The GrowWell sprout — the same mark as the launcher icon: a gently bowed stem
// with two slim curved leaves (verdant + coral) and a coral seed at the root.
// Gradient fills give it the icon's depth; base stops come from theme tokens so
// the mark tracks the palette. Transparent, so it sits on any app surface. The
// viewBox frames the mark, so it stays centred at every `size`.
export default function Logo({ size = 96 }: { size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="172 200 705 705"
      accessibilityRole="image"
      accessibilityLabel="GrowWell logo"
    >
      <Defs>
        <LinearGradient id="lg-stem" x1="0.5" y1="0" x2="0.5" y2="1">
          <Stop offset="0" stopColor={colors.accent} />
          <Stop offset="1" stopColor={colors.primary} />
        </LinearGradient>
        <LinearGradient id="lg-green" x1="0.1" y1="0.2" x2="0.85" y2="1">
          <Stop offset="0" stopColor="#5BEDB4" />
          <Stop offset="1" stopColor={colors.primary} />
        </LinearGradient>
        <LinearGradient id="lg-coral" x1="0.9" y1="0.1" x2="0.2" y2="1">
          <Stop offset="0" stopColor="#FF9670" />
          <Stop offset="1" stopColor={colors.pop} />
        </LinearGradient>
        <RadialGradient id="lg-seed" cx="0.38" cy="0.32" r="0.78">
          <Stop offset="0" stopColor="#FF8E68" />
          <Stop offset="0.55" stopColor={colors.pop} />
          <Stop offset="1" stopColor="#CF3C19" />
        </RadialGradient>
      </Defs>

      {/* stem — gently bowed, ends inside the seed so the coral disk caps it */}
      <Path
        d="M 512 836 C 490 720 488 612 508 528"
        fill="none"
        stroke="url(#lg-stem)"
        strokeWidth={52}
        strokeLinecap="round"
      />
      {/* left leaf (verdant) + right leaf (coral) */}
      <Path d="M 512 642 C 393 616 273 514 196 369 C 350 420 470 505 512 642 Z" fill="url(#lg-green)" />
      <Path d="M 512 531 C 640 497 777 386 853 223 C 683 275 563 386 512 531 Z" fill="url(#lg-coral)" />
      {/* faint veins for depth (read at larger sizes, vanish when tiny) */}
      <Path d="M 498 612 C 392 556 300 480 232 392" fill="none" stroke="#0C2017" strokeWidth={7} strokeLinecap="round" opacity={0.22} />
      <Path d="M 528 506 C 626 452 724 360 818 256" fill="none" stroke="#3A1207" strokeWidth={7} strokeLinecap="round" opacity={0.26} />
      {/* coral seed at the root */}
      <Circle cx={512} cy={844} r={39} fill="url(#lg-seed)" />
    </Svg>
  )
}

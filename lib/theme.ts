// ============================================================================
// GrowWell design tokens — "Garden after dark"
// ============================================================================
//
// The app a parent opens AFTER BEDTIME — kids finally asleep, a quiet moment to
// check in. So the surface is a calm, premium dark, the way Spotify and Discord
// own the night. But where they go near-black + acid-green / blurple, GrowWell
// goes its own way:
//
//   • Background is a deep GREEN-INK (#0B1711), not black — warmer, and tied to
//     the brand's verdant DNA.
//   • The single bold accent is a warm CORAL (#F4572E) — appetite, care, energy.
//     Coral-on-dark-green is uncommon and unmistakably GrowWell (Spotify=green,
//     Discord=blurple).
//   • A fresh MINT (#34D199) carries "growth / on-track" data.
//
// Elevation comes from layered surfaces (bg → surface → surfaceAlt), not heavy
// shadows (which barely read on dark). Vibrant button fills carry bold/large
// text only (AA-large); body text always sits on the dark surfaces (AAA).
// ============================================================================

export const colors = {
  // --- Surfaces (three elevation levels) ---
  bg: '#0B1711', // app background: deep green-ink
  surface: '#13241B', // cards, sheets (one step up)
  surfaceAlt: '#1C3327', // inputs, raised panels, toasts (two steps up)

  // --- Ink / hero surfaces ---
  inkVerdant: '#0E2018', // hero field base (for gradients)
  inkVerdantSoft: '#1A3527', // layered panel on the hero
  onInk: '#ECF7F0', // text/icons on hero
  onInkMuted: '#9BB9AA', // secondary text on hero

  // --- Brand: Verdant (primary) ---
  primary: '#17A86C', // primary actions/icons (bold white text = AA-large)
  primaryStrong: '#0E6E47', // pressed / deeper
  primarySoft: '#173628', // dark-green chip / secondary-button fill
  primarySofter: '#122A1F', // faint section tint behind content

  // --- Brand: Coral (the signature spark) ---
  pop: '#F4572E', // the one hero action per screen (FAB, growth line)
  popSoft: '#3A1C13', // dark coral tint for badges/pills

  // --- Secondary green (positive / data) ---
  accent: '#34D199', // bright mint: "on track", chart positives, toggles

  // --- Ink & neutrals ---
  text: '#ECF7F0', // primary text (AAA on bg)
  textMuted: '#93B0A1', // secondary text, labels (AA on bg)
  textFaint: '#6A8779', // hints, disclaimers, tertiary
  placeholder: '#5E7A6C', // input placeholders
  border: '#213A2C', // hairlines, card outlines
  borderStrong: '#2E4B3A', // input outlines needing more definition

  // --- Semantic states (tuned for dark) ---
  success: '#34D199',
  successSoft: '#14301F',
  warn: '#F0B23C',
  warnSoft: '#33280F',
  danger: '#FF6B6B',
  dangerSoft: '#34191A',
  info: '#56A8E8',
  infoSoft: '#14283A',
}

// Categorical palette for data viz — brightened so series read on the dark field.
export const chartPalette = [
  '#22C07E', // verdant
  '#FF7A52', // coral
  '#56A8E8', // blue
  '#F0B23C', // amber
  '#9B7BFF', // violet
  '#2FD0C0', // teal
] as const

// Hero gradient (verdant glow → ink) for the dark "now playing"-style headers.
export const brandGradient = ['#1A4631', '#0B1711'] as const

// The signature spark — coral warmed toward amber, reserved for the ONE hero
// element per screen (the Growth Line stroke, a hero numeral) so it reads lit
// rather than flat-filled. Use sparingly; coral stays rationed.
export const sparkGradient = ['#F4572E', '#F0B23C'] as const

// A warm halo for that single spark (the growth line / hero numeral glow).
export const sparkGlow = {
  shadowColor: '#F4572E',
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.55,
  shadowRadius: 12,
  elevation: 6,
} as const

// Soft lift — barely visible on dark, but kept for elevation on lighter overlays.
export const shadow = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.25,
  shadowRadius: 12,
  elevation: 3,
} as const

// The FAB carries the coral spark, so it gets a warm glow.
export const fabShadow = {
  shadowColor: '#F4572E',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.4,
  shadowRadius: 14,
  elevation: 8,
} as const

// Friendly avatar palette; a child's name maps to a stable colour so each
// profile is visually distinct. Dark tinted background + bright same-hue
// foreground — colourful glowing chips on the dark field, spanning the wheel.
const AVATAR_PALETTE: { bg: string; fg: string }[] = [
  { bg: '#16382A', fg: '#3FD89B' }, // verdant
  { bg: '#3A201A', fg: '#FF8A6B' }, // coral
  { bg: '#16294A', fg: '#6FB3FF' }, // blue
  { bg: '#241C44', fg: '#A98BFF' }, // violet
  { bg: '#33280F', fg: '#F0C04C' }, // amber
  { bg: '#123431', fg: '#3FD6C6' }, // teal
  { bg: '#33162A', fg: '#FF7FC0' }, // pink
  { bg: '#26310F', fg: '#A6D84C' }, // lime
]

export function avatarColors(name: string): { bg: string; fg: string } {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length]
}

// ============================================================================
// Scales — a formal system so spacing, corners, and type stay deliberate.
// ============================================================================

// 4-based spacing scale. Reach for these instead of ad-hoc pixel values.
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const

// Corner radii — generous, for the rounded Spotify/Discord geometry.
export const radius = {
  sm: 12,
  md: 14,
  card: 16, // the standard content-card corner (one source of truth)
  lg: 18,
  xl: 24,
  pill: 999,
} as const

// Type scale. Display roles use Bricolage Grotesque (set via <Display>); the
// rest are Hanken sizes documented here so screens reference one source of truth.
export const type = {
  displayXL: { fontSize: 56, lineHeight: 58 }, // the single hero numeral
  displayL: { fontSize: 32, lineHeight: 36 }, // hero headline
  headline: { fontSize: 22, lineHeight: 28 }, // section / card headline
  title: { fontSize: 18, lineHeight: 24 },
  body: { fontSize: 15, lineHeight: 22 },
  label: { fontSize: 13, lineHeight: 18 },
  caption: { fontSize: 12, lineHeight: 16 },
} as const

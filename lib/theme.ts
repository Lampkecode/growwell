// ============================================================================
// GrowWell design tokens — "Verdant & Coral"
// ============================================================================
//
// A signature two-colour identity, the way Discord owns Blurple, Strava owns
// orange, and Spotify owns its green. GrowWell owns a NEAR-COMPLEMENTARY DUO:
//
//   • Verdant  #0F8257  — a deep, living jade-emerald (hue ~152°).
//                          "Grow": health, vitality, nature, positive/"go".
//   • Coral    #E85530  — a warm coral-orange (hue ~12°), ~140° opposite Verdant.
//                          "Well": warmth, care, appetite, human energy.
//
// Why this pairing is ownable: health/nutrition apps almost universally reach
// for green + teal or green + blue (cool, clinical). Pairing a trustworthy green
// with a WARM coral is unusual, friendly, and family-facing — and the specific
// tones below were tuned by hand rather than pulled from a stock palette.
//
// Colour-theory basis:
//   - Verdant and Coral sit ~140° apart on the wheel: a "split/near-complement"
//     that gives maximum vibrancy without the vibrating harshness of a true
//     180° complement.
//   - Verdant is the calm, dominant brand colour (≈60% of coloured surface).
//     Coral is the high-energy spark used sparingly (≈10%) for the single most
//     important action on a screen — the 60-30-10 rule.
//   - Neutrals carry a faint Verdant undertone (low-saturation greens) so greys
//     feel part of the family instead of a separate cool-grey system.
//
// Accessibility: every text/background pairing used for body or control text is
// tuned to clear WCAG AA. Key checks (contrast ratio):
//   white on primary  #0F8257 → 4.83:1  (AA normal)
//   white on pop      #E85530 → 3.64:1  (AA large — pop is for big/bold only)
//   textMuted on bg   → 5.1:1   (AA normal)
//   text on bg        → ~13:1   (AAA)
// ============================================================================

export const colors = {
  // --- Surfaces ---
  bg: '#F8FBF9', // app background: near-white with the faintest Verdant wash
  surface: '#FFFFFF', // cards, sheets
  surfaceAlt: '#EDF7F2', // inset/section panels, subtle elevation

  // --- Brand: Verdant (primary) ---
  primary: '#0F8257', // primary actions, headers, icons (white text = AA)
  primaryStrong: '#0F5C38', // pressed states, deep headers, high-emphasis ink-green
  primarySoft: '#D6F2E4', // soft-filled chips / secondary buttons
  primarySofter: '#ECF9F2', // faint section tint behind content

  // --- Brand: Coral (the signature spark) ---
  pop: '#E85530', // reserve for the one hero action per screen (e.g. the FAB)
  popSoft: '#FDE8E3', // coral wash for highlight pills / badges

  // --- Secondary green (positive / data-positive) ---
  accent: '#2FB179', // lively spring green: "on track", chart positives, toggles

  // --- Ink & neutrals (Verdant-tinted greys) ---
  text: '#182E26', // primary text — near-black with a green undertone
  textMuted: '#58746A', // secondary text, labels (AA on bg)
  textFaint: '#88A39A', // hints, disclaimers, tertiary
  placeholder: '#A7BCB2', // input placeholders
  border: '#DCEBE4', // hairlines, card outlines
  borderStrong: '#C5DDD3', // input outlines needing more definition

  // --- Semantic states ---
  success: '#1A9E5C',
  successSoft: '#DCF4E7',
  warn: '#E0922B',
  warnSoft: '#FBEEDA',
  danger: '#E23C36',
  dangerSoft: '#FDE9E8',
  info: '#2F80D6',
  infoSoft: '#E3EEFB',
}

// Categorical palette for data viz (growth chart, compare, percentile bands).
// Ordered for maximum adjacent-hue separation so series stay distinguishable.
export const chartPalette = [
  '#0F8257', // verdant
  '#E85530', // coral
  '#2F80D6', // blue
  '#E0922B', // amber
  '#7C5CD6', // violet
  '#14A89B', // teal
] as const

// Brand gradient (Verdant → brighter Verdant) for future hero/splash surfaces.
export const brandGradient = ['#0F8257', '#16A06C'] as const

export const shadow = {
  shadowColor: '#0B2A20',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.06,
  shadowRadius: 8,
  elevation: 2,
} as const

// The FAB carries the coral spark, so it gets a warm, slightly stronger lift.
export const fabShadow = {
  shadowColor: '#7A2A14',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.28,
  shadowRadius: 10,
  elevation: 6,
} as const

// Friendly avatar palette; a child's name maps to a stable colour so each
// profile is visually distinct. Soft background + bold same-hue foreground,
// spanning the wheel so siblings rarely collide.
const AVATAR_PALETTE: { bg: string; fg: string }[] = [
  { bg: '#D6F2E4', fg: '#0F8257' }, // verdant
  { bg: '#FBE4DC', fg: '#C24628' }, // coral
  { bg: '#DEEAFB', fg: '#2C6CC0' }, // blue
  { bg: '#E9E2FA', fg: '#6849C2' }, // violet
  { bg: '#FBEFCF', fg: '#956711' }, // amber
  { bg: '#D2F0EC', fg: '#127E75' }, // teal
  { bg: '#FBE0EE', fg: '#B23B82' }, // pink
  { bg: '#E9F3CF', fg: '#5C7817' }, // lime
]

export function avatarColors(name: string): { bg: string; fg: string } {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length]
}

// Shared design tokens so colours and spacing stay consistent across screens.
export const colors = {
  bg: '#F4FAF6',
  surface: '#FFFFFF',
  primary: '#2D6A4F',
  primarySoft: '#D8F3DC',
  primarySofter: '#EAF7EE',
  border: '#D4ECD9',
  text: '#1B2A24',
  textMuted: '#5A7368',
  textFaint: '#8AA89E',
  placeholder: '#A0B5AC',
  accent: '#52B788',
  danger: '#D64045',
  dangerSoft: '#FDE8E8',
  warn: '#B7791F',
  warnSoft: '#FCF3E3',
}

export const shadow = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.06,
  shadowRadius: 8,
  elevation: 2,
} as const

export const fabShadow = {
  shadowColor: '#1B2A24',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.25,
  shadowRadius: 10,
  elevation: 6,
} as const

// Friendly avatar palette; a child's name maps to a stable colour so each
// profile is visually distinct. Each entry is a soft background + bold text.
const AVATAR_PALETTE: { bg: string; fg: string }[] = [
  { bg: '#D8F3DC', fg: '#2D6A4F' }, // green
  { bg: '#FCE7D2', fg: '#B5651D' }, // peach
  { bg: '#DCE7FB', fg: '#3A5BA0' }, // blue
  { bg: '#F3DCEF', fg: '#9C3D86' }, // pink
  { bg: '#FBF1C7', fg: '#9A7D1A' }, // yellow
  { bg: '#D7F1EE', fg: '#1F7A6E' }, // teal
]

export function avatarColors(name: string): { bg: string; fg: string } {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length]
}

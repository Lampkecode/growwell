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

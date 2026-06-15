import React from 'react'
import { StyleSheet, Text, TextInput } from 'react-native'
import {
  useFonts,
  HankenGrotesk_400Regular,
  HankenGrotesk_500Medium,
  HankenGrotesk_600SemiBold,
  HankenGrotesk_700Bold,
  HankenGrotesk_800ExtraBold,
} from '@expo-google-fonts/hanken-grotesk'
import {
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from '@expo-google-fonts/bricolage-grotesque'

export const FONT_FAMILY = {
  // Hanken Grotesk — body / UI (the global default; see applyGlobalFont).
  regular: 'HankenGrotesk_400Regular',
  medium: 'HankenGrotesk_500Medium',
  semibold: 'HankenGrotesk_600SemiBold',
  bold: 'HankenGrotesk_700Bold',
  extrabold: 'HankenGrotesk_800ExtraBold',
  // Bricolage Grotesque — display only (headlines + big numerals). Opt-in via
  // <Display>. A characterful display grotesque, distinct from the clean
  // grotesques Spotify/Discord use.
  display: 'BricolageGrotesque_600SemiBold',
  displaySemibold: 'BricolageGrotesque_600SemiBold',
  displayBold: 'BricolageGrotesque_700Bold',
  displayBlack: 'BricolageGrotesque_800ExtraBold',
}

// Loads every weight used across the app.
export function useAppFonts() {
  return useFonts({
    HankenGrotesk_400Regular,
    HankenGrotesk_500Medium,
    HankenGrotesk_600SemiBold,
    HankenGrotesk_700Bold,
    HankenGrotesk_800ExtraBold,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
  })
}

// React Native can't pick a custom font file from `fontWeight` alone on Android,
// so map the weight the styles already use to the matching Hanken family.
function familyForWeight(weight: unknown): string {
  switch (String(weight)) {
    case '900':
    case '800':
      return FONT_FAMILY.extrabold
    case '700':
    case 'bold':
      return FONT_FAMILY.bold
    case '600':
      return FONT_FAMILY.semibold
    case '500':
      return FONT_FAMILY.medium
    default:
      return FONT_FAMILY.regular
  }
}

// Apply Hanken Grotesk app-wide by injecting a fontFamily (chosen from the
// resolved fontWeight) into every Text / TextInput, unless one is set explicitly.
// Done once, before the tree renders.
let applied = false
export function applyGlobalFont(): void {
  if (applied) return
  applied = true
  for (const Comp of [Text, TextInput] as unknown as Array<{ render?: (...a: unknown[]) => unknown }>) {
    const orig = Comp.render
    if (typeof orig !== 'function') continue
    Comp.render = function patched(this: unknown, ...args: unknown[]) {
      const el = orig.apply(this, args) as React.ReactElement<{ style?: unknown }> | null
      if (!el || !el.props) return el
      const flat = (StyleSheet.flatten(el.props.style as never) || {}) as {
        fontFamily?: string
        fontWeight?: unknown
      }
      if (flat.fontFamily) return el // respect an explicit choice
      const fontFamily = familyForWeight(flat.fontWeight)
      return React.cloneElement(el, { style: [{ fontFamily }, el.props.style] } as never)
    }
  }
}

applyGlobalFont()

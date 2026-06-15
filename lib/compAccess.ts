import AsyncStorage from '@react-native-async-storage/async-storage'

// Free-access promo code. Typed into the paywall, it permanently unlocks the app
// on this device (bypassing the subscription). Handy for getting yourself and
// TestFlight testers past the paywall, and for gifting access.
//
// ⚠️ Before a PUBLIC App Store release, decide whether to keep this: a custom
// code that unlocks the full paid app can run afoul of Apple Guideline 3.1.1
// (paid functionality should unlock via In-App Purchase). Apple's blessed path
// for free subscriptions is Offer Codes in App Store Connect. The code below is
// also extractable from the app bundle, so treat it as a convenience, not a
// security control. To change or disable: edit COMP_CODE (empty string = off).
const COMP_CODE = 'beachtrip'
const COMP_KEY = 'kidnutri_comp_access'

export function normalizeCode(input: string): string {
  return input.trim().toLowerCase()
}

export async function hasCompAccess(): Promise<boolean> {
  return (await AsyncStorage.getItem(COMP_KEY)) === '1'
}

// Grants access and returns true when the code matches; false otherwise.
export async function redeemCompCode(input: string): Promise<boolean> {
  if (!COMP_CODE || normalizeCode(input) !== COMP_CODE) return false
  await AsyncStorage.setItem(COMP_KEY, '1')
  return true
}

export async function clearCompAccess(): Promise<void> {
  await AsyncStorage.removeItem(COMP_KEY)
}

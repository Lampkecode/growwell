import { useState } from 'react'
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useSubscription } from './SubscriptionProvider'
import Logo from './Logo'
import Display from './Display'
import { TERMS_URL, PRIVACY_URL } from '../lib/legal'
import { brandGradient, colors, fabShadow, radius, shadow, space } from '../lib/theme'

const BENEFITS = [
  { icon: 'people-outline', text: 'Unlimited child profiles' },
  { icon: 'trending-up-outline', text: 'Growth tracking & interactive charts' },
  { icon: 'restaurant-outline', text: 'Food logging & daily nutrition targets' },
  { icon: 'calendar-outline', text: 'Meal planner, weekly planner & shopping lists' },
  { icon: 'notifications-outline', text: 'Reminders for water, meals & weigh-ins' },
] as const

export default function Paywall() {
  const insets = useSafeAreaInsets()
  const { product, purchase, restore, purchasing, redeem } = useSubscription()

  const [showCode, setShowCode] = useState(false)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState<string | null>(null)

  // displayPrice is the localized amount only (e.g. "$9.99"); pair it with the
  // billing period so the renewal terms are always shown — Apple 3.1.2 requires
  // the price AND duration, and the period would otherwise vanish once the live
  // product loads. The SKU (growwell_premium_monthly) is monthly. NOTE: the real
  // charged price is the one set on the App Store Connect / Play product — this
  // fallback only shows before the live product loads (Expo Go, offline).
  const priceLabel = `${product?.displayPrice ?? '$9.99'} / month`

  async function applyCode() {
    setCodeError(null)
    const ok = await redeem(code)
    // On success the gate swaps to the app immediately; nothing more to do here.
    if (!ok) setCodeError("That code isn't valid.")
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + 24 },
      ]}
    >
      <LinearGradient
        colors={[...brandGradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { paddingTop: insets.top + 32 }]}
      >
        <View style={styles.logoWrap}>
          <Logo size={56} />
        </View>
        <Text style={styles.kicker}>GrowWell</Text>
        <Display variant="l" weight="bold" color={colors.onInk} style={styles.title}>
          Premium
        </Display>
        <Text style={styles.subtitle}>
          Everything you need to track and support your child's nutrition.
        </Text>
      </LinearGradient>

      <View style={styles.body}>
        <View style={styles.card}>
          {BENEFITS.map((b) => (
            <View key={b.text} style={styles.benefitRow}>
              <View style={styles.benefitChip}>
                <Ionicons name={b.icon} size={18} color={colors.accent} />
              </View>
              <Text style={styles.benefitText}>{b.text}</Text>
            </View>
          ))}
        </View>

        <View style={styles.priceWrap}>
          <Text style={styles.trialLine}>7 days free, then {priceLabel}</Text>
          <Text style={styles.priceSub}>Cancel anytime before the trial ends and you won't be charged.</Text>
        </View>

        <Pressable
          style={[styles.cta, purchasing && styles.ctaDisabled]}
          onPress={purchase}
          disabled={purchasing}
          accessibilityRole="button"
          accessibilityLabel="Start 7 day free trial"
        >
          {purchasing ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.ctaText}>Start 7-day free trial</Text>
          )}
        </Pressable>

      <Pressable
        style={styles.restoreBtn}
        onPress={restore}
        accessibilityRole="button"
        accessibilityLabel="Restore purchases"
      >
        <Text style={styles.restoreText}>Restore purchases</Text>
      </Pressable>

      {showCode ? (
        <View style={styles.codeWrap}>
          <View style={styles.codeRow}>
            <TextInput
              style={styles.codeInput}
              placeholder="Enter code"
              placeholderTextColor={colors.placeholder}
              value={code}
              onChangeText={(t) => {
                setCode(t)
                if (codeError) setCodeError(null)
              }}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={applyCode}
              accessibilityLabel="Promo code"
            />
            <Pressable
              style={styles.codeBtn}
              onPress={applyCode}
              accessibilityRole="button"
              accessibilityLabel="Redeem code"
            >
              <Text style={styles.codeBtnText}>Redeem</Text>
            </Pressable>
          </View>
          {codeError && <Text style={styles.codeError}>{codeError}</Text>}
        </View>
      ) : (
        <Pressable
          style={styles.codeLinkBtn}
          onPress={() => setShowCode(true)}
          accessibilityRole="button"
          accessibilityLabel="Have a code?"
        >
          <Text style={styles.codeLinkText}>Have a code?</Text>
        </Pressable>
      )}

      <Text style={styles.disclosure}>
        Payment is charged to your App Store or Google Play account at confirmation of purchase.
        The subscription renews automatically unless cancelled at least 24 hours before the end of
        the current period. Manage or cancel anytime in your store account settings.
      </Text>

      <View style={styles.legalRow}>
        <Pressable onPress={() => Linking.openURL(TERMS_URL)} hitSlop={8}>
          <Text style={styles.legalLink}>Terms of Use</Text>
        </Pressable>
        <Text style={styles.legalDot}>·</Text>
        <Pressable onPress={() => Linking.openURL(PRIVACY_URL)} hitSlop={8}>
          <Text style={styles.legalLink}>Privacy Policy</Text>
        </Pressable>
      </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { alignItems: 'stretch' },
  hero: {
    backgroundColor: colors.inkVerdant,
    alignItems: 'center',
    paddingHorizontal: space.xxl,
    paddingBottom: space.xxxl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  logoWrap: { marginBottom: space.md },
  kicker: {
    color: colors.onInkMuted,
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: { marginTop: 2 },
  subtitle: {
    fontSize: 15,
    color: colors.onInkMuted,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: space.sm,
    paddingHorizontal: 8,
  },
  body: { paddingHorizontal: 24, paddingTop: space.xl, alignItems: 'center' },
  card: {
    alignSelf: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    gap: 14,
    marginBottom: 22,
    ...shadow,
  },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  benefitChip: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitText: { flex: 1, fontSize: 15, color: colors.text, fontWeight: '600' },
  priceWrap: { alignItems: 'center', marginBottom: 16 },
  trialLine: { fontSize: 18, fontWeight: '800', color: colors.text },
  priceSub: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 12,
  },
  cta: {
    alignSelf: 'stretch',
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    ...fabShadow,
  },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  restoreBtn: { paddingVertical: 14 },
  restoreText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  codeLinkBtn: { paddingVertical: 8 },
  codeLinkText: { color: colors.textMuted, fontSize: 14, fontWeight: '600' },
  codeWrap: { alignSelf: 'stretch', marginTop: 8 },
  codeRow: { flexDirection: 'row', gap: 10 },
  codeInput: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
  },
  codeBtn: {
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeBtnText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  codeError: { color: colors.danger, fontSize: 13, marginTop: 8, textAlign: 'center' },
  disclosure: {
    fontSize: 11,
    color: colors.textFaint,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  legalRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legalLink: { fontSize: 12, color: colors.textMuted, fontWeight: '600', textDecorationLine: 'underline' },
  legalDot: { color: colors.textFaint },
})

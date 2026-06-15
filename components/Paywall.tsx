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
import { useSubscription } from './SubscriptionProvider'
import Logo from './Logo'
import { TERMS_URL, PRIVACY_URL } from '../lib/legal'
import { colors, shadow } from '../lib/theme'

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

  const priceLabel = product?.displayPrice ?? '$4.99 / month'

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
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <View style={styles.logoWrap}>
        <Logo size={64} />
      </View>
      <Text style={styles.title}>GrowWell Premium</Text>
      <Text style={styles.subtitle}>
        Everything you need to track and support your child's nutrition.
      </Text>

      <View style={styles.card}>
        {BENEFITS.map((b) => (
          <View key={b.text} style={styles.benefitRow}>
            <Ionicons name={b.icon} size={20} color={colors.primary} />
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
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 24, alignItems: 'center' },
  logoWrap: { marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '800', color: colors.primary, marginBottom: 6 },
  subtitle: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 22,
    paddingHorizontal: 8,
  },
  card: {
    alignSelf: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    gap: 14,
    marginBottom: 22,
    ...shadow,
  },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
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
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 17,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  ctaDisabled: { opacity: 0.6 },
  ctaText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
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

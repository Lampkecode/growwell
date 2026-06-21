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
import type { PlanId } from '../lib/subscription'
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

const PROOF = [
  { icon: 'shield-checkmark-outline', text: 'WHO & CDC growth standards' },
  { icon: 'lock-closed-outline', text: 'Private — stays on your device' },
  { icon: 'ban-outline', text: 'No ads, ever' },
] as const

// Pull the leading currency symbol off a localized price string ("$59.99" → "$",
// "59,99 €" → "" then fall back). Best-effort; only used for the derived
// per-month figure, never for the charged amount.
function currencySymbol(displayPrice: string): string {
  const m = displayPrice.match(/^[^\d\s]+/)
  return m ? m[0] : '$'
}

export default function Paywall() {
  const insets = useSafeAreaInsets()
  const { products, purchase, restore, purchasing, redeem } = useSubscription()

  const [plan, setPlan] = useState<PlanId>('annual') // annual recommended by default
  const [showCode, setShowCode] = useState(false)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState<string | null>(null)

  // displayPrice is the localized amount only (e.g. "$9.99"); pair it with the
  // billing period so the renewal terms are always shown — Apple 3.1.2 requires
  // the price AND duration. NOTE: the real charged price is the one set on the
  // App Store Connect / Play product — these fallbacks only show before the live
  // products load (Expo Go, offline) or before the annual SKU is configured.
  const monthlyPrice = products.monthly?.displayPrice ?? '$9.99'
  const sixmonthPrice = products.sixmonth?.displayPrice ?? '$47.99'
  const annualPrice = products.annual?.displayPrice ?? '$59.99'

  // Numeric prices (when the store exposes them) drive the "~$X/mo" and savings
  // figures so they stay correct if the configured prices ever change.
  const numPrice = (p: typeof products.monthly): number | null => {
    const v = (p as { price?: unknown } | null)?.price
    return typeof v === 'number' ? v : null
  }
  const monthlyNum = numPrice(products.monthly) ?? 9.99
  const sixmonthNum = numPrice(products.sixmonth) ?? 47.99
  const annualNum = numPrice(products.annual) ?? 59.99
  const sym = currencySymbol(annualPrice)

  // Per-month equivalent + % saved vs paying monthly, per plan.
  const perMonthAnnual = annualNum / 12
  const perMonthSix = sixmonthNum / 6
  const savingsAnnual = Math.max(0, Math.round((1 - perMonthAnnual / monthlyNum) * 100))
  const savingsSix = Math.max(0, Math.round((1 - perMonthSix / monthlyNum) * 100))
  const perMonthLabel = `${sym}${perMonthAnnual.toFixed(2)}/mo`
  const perMonthSixLabel = `${sym}${perMonthSix.toFixed(2)}/mo`

  // The full renewal phrase for the trial line, per selected plan.
  const renewLabel =
    plan === 'annual'
      ? `${annualPrice}/year`
      : plan === 'sixmonth'
        ? `${sixmonthPrice}/6 months`
        : `${monthlyPrice}/month`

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
        <Text style={styles.kicker}>GrowWell Premium</Text>
        <Display variant="l" weight="bold" color={colors.onInk} style={styles.title}>
          Feed them with confidence
        </Display>
        <Text style={styles.subtitle}>
          Track growth and nutrition against WHO & CDC standards — and see exactly what to do next.
        </Text>
      </LinearGradient>

      <View style={styles.body}>
        {/* Mechanism — what unlocks */}
        <Text style={styles.sectionLabel}>Everything unlocks</Text>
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

        {/* Proof / trust — before the price */}
        <View style={styles.proofRow}>
          {PROOF.map((p) => (
            <View key={p.text} style={styles.proofItem}>
              <Ionicons name={p.icon} size={16} color={colors.primary} />
              <Text style={styles.proofText}>{p.text}</Text>
            </View>
          ))}
        </View>

        {/* Plan selector — annual recommended */}
        <View style={styles.planWrap}>
          <Pressable
            style={[styles.planCard, plan === 'annual' && styles.planCardActive]}
            onPress={() => setPlan('annual')}
            accessibilityRole="radio"
            accessibilityState={{ selected: plan === 'annual' }}
            accessibilityLabel={`Annual plan, ${annualPrice} per year, about ${perMonthLabel}`}
          >
            {savingsAnnual > 0 && (
              <View style={styles.bestBadge}>
                <Text style={styles.bestBadgeText}>BEST VALUE · SAVE {savingsAnnual}%</Text>
              </View>
            )}
            <View style={styles.planMain}>
              <View style={styles.radio}>
                {plan === 'annual' && <View style={styles.radioDot} />}
              </View>
              <View style={styles.planText}>
                <Text style={styles.planName}>Annual</Text>
                <Text style={styles.planSub}>{annualPrice} / year · just {perMonthLabel}</Text>
              </View>
            </View>
          </Pressable>

          <Pressable
            style={[styles.planCard, plan === 'sixmonth' && styles.planCardActive]}
            onPress={() => setPlan('sixmonth')}
            accessibilityRole="radio"
            accessibilityState={{ selected: plan === 'sixmonth' }}
            accessibilityLabel={`6 month plan, ${sixmonthPrice} for 6 months, about ${perMonthSixLabel}`}
          >
            {savingsSix > 0 && (
              <View style={styles.saveBadge}>
                <Text style={styles.saveBadgeText}>SAVE {savingsSix}%</Text>
              </View>
            )}
            <View style={styles.planMain}>
              <View style={styles.radio}>
                {plan === 'sixmonth' && <View style={styles.radioDot} />}
              </View>
              <View style={styles.planText}>
                <Text style={styles.planName}>6 months</Text>
                <Text style={styles.planSub}>{sixmonthPrice} / 6 months · {perMonthSixLabel}</Text>
              </View>
            </View>
          </Pressable>

          <Pressable
            style={[styles.planCard, plan === 'monthly' && styles.planCardActive]}
            onPress={() => setPlan('monthly')}
            accessibilityRole="radio"
            accessibilityState={{ selected: plan === 'monthly' }}
            accessibilityLabel={`Monthly plan, ${monthlyPrice} per month`}
          >
            <View style={styles.planMain}>
              <View style={styles.radio}>
                {plan === 'monthly' && <View style={styles.radioDot} />}
              </View>
              <View style={styles.planText}>
                <Text style={styles.planName}>Monthly</Text>
                <Text style={styles.planSub}>{monthlyPrice} / month</Text>
              </View>
            </View>
          </Pressable>
        </View>

        <Text style={styles.trialLine}>
          7 days free, then {renewLabel}
        </Text>
        <Text style={styles.priceSub}>Cancel anytime before the trial ends and you won't be charged.</Text>

        <Pressable
          style={[styles.cta, purchasing && styles.ctaDisabled]}
          onPress={() => purchase(plan)}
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
  sectionLabel: {
    alignSelf: 'flex-start',
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: space.sm,
  },
  card: {
    alignSelf: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    gap: 14,
    marginBottom: 18,
    ...shadow,
  },
  proofRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
    marginBottom: 22,
  },
  proofItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  proofText: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  planWrap: { alignSelf: 'stretch', gap: 12, marginBottom: 18 },
  planCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 2,
    borderColor: colors.border,
    paddingVertical: 16,
    paddingHorizontal: 16,
    ...shadow,
  },
  planCardActive: { borderColor: colors.pop, backgroundColor: colors.successSoft },
  bestBadge: {
    position: 'absolute',
    top: -10,
    right: 14,
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  bestBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  // The mid-tier 6-month badge — mint, so it reads as a saving without competing
  // with the coral "best value" on annual.
  saveBadge: {
    position: 'absolute',
    top: -10,
    right: 14,
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  saveBadgeText: { color: colors.bg, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  planMain: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.pop },
  planText: { flex: 1 },
  planName: { fontSize: 16, fontWeight: '800', color: colors.text },
  planSub: { fontSize: 13, color: colors.textMuted, fontWeight: '600', marginTop: 2 },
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
  trialLine: { fontSize: 18, fontWeight: '800', color: colors.text, textAlign: 'center' },
  priceSub: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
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

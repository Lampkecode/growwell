import { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { getChildById } from '../../lib/storage'
import { getMealPlan } from '../../lib/meals'
import ChildNavBar from '../../components/ChildNavBar'
import Display from '../../components/Display'
import { MealPlan } from '../../data/mealPlans'
import { colors, fabShadow, radius, shadow } from '../../lib/theme'

// Colour-code each meal by time of day (the chip behind its emoji + a left edge
// on the card), so the day reads at a glance. Coral is reserved for the primary
// CTA, so it's not used here.
const MEAL_TINT: { match: string; bg: string; fg: string }[] = [
  { match: 'breakfast', bg: colors.warnSoft, fg: colors.warn },
  { match: 'lunch', bg: colors.primarySoft, fg: colors.accent },
  { match: 'dinner', bg: colors.infoSoft, fg: colors.info },
  { match: 'snack', bg: colors.successSoft, fg: colors.success },
]
function mealTint(name: string): { bg: string; fg: string } {
  const n = name.toLowerCase()
  return MEAL_TINT.find((m) => n.includes(m.match)) ?? { bg: colors.primarySoft, fg: colors.primary }
}

export default function MealPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [name, setName] = useState('')
  const [plan, setPlan] = useState<MealPlan | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getChildById(id).then((c) => {
      if (c) {
        setName(c.name)
        setPlan(getMealPlan(c.birth_date))
      }
      setLoading(false)
    })
  }, [id])

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  if (!plan) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Profile not found.</Text>
      </View>
    )
  }

  return (
    <View style={styles.screen}>
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Display variant="l" weight="bold" color={colors.text} style={styles.headerTitle}>
          {name}'s day
        </Display>
        <Text style={styles.headerSub}>A sample day of meals, sized for this age.</Text>
      </View>

      <View style={styles.introCard}>
        <View style={[styles.mealChip, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="information-circle" size={18} color={colors.accent} />
        </View>
        <Text style={styles.introText}>{plan.intro}</Text>
      </View>

      <Pressable style={styles.planBtn} onPress={() => router.push(`/planner/${id}`)}>
        <Ionicons name="calendar-outline" size={18} color="#FFFFFF" />
        <Text style={styles.planBtnText}>Plan the week &amp; make a shopping list</Text>
      </Pressable>

      {plan.meals.map((meal) => {
        const tint = mealTint(meal.name)
        return (
          <View key={meal.name} style={[styles.card, { borderLeftWidth: 3, borderLeftColor: tint.fg }]}>
            <View style={styles.cardHead}>
              <View style={[styles.mealChip, { backgroundColor: tint.bg }]}>
                <Text style={styles.emoji}>{meal.emoji}</Text>
              </View>
              <Text style={[styles.mealName, { color: tint.fg }]}>{meal.name}</Text>
            </View>
            <Text style={styles.idea}>{meal.idea}</Text>
          </View>
        )
      })}

      <View style={styles.portions}>
        <View style={styles.portionsHead}>
          <View style={[styles.mealChip, { backgroundColor: colors.primarySoft }]}>
            <Text style={styles.emoji}>🍽️</Text>
          </View>
          <Text style={styles.portionsTitle}>Portion guide</Text>
        </View>
        <Text style={styles.portionsText}>{plan.portions}</Text>
      </View>

      <View style={styles.note}>
        <Ionicons name="shield-checkmark-outline" size={14} color={colors.textFaint} />
        <Text style={styles.disclaimer}>
          Example ideas for {name} — adapt portions and foods to appetite, culture,
          and any allergies. Speak with your paediatrician about specific concerns.
        </Text>
      </View>
    </ScrollView>
      <ChildNavBar childId={id} />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 40 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  muted: { fontSize: 16, color: colors.textMuted },
  header: { marginBottom: 16 },
  headerTitle: {},
  headerSub: { fontSize: 14, color: colors.textMuted, marginTop: 4, lineHeight: 20 },
  introCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: colors.primarySofter,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  introText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 21 },
  planBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: 15,
    marginBottom: 18,
    ...fabShadow,
  },
  planBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    ...shadow,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  mealChip: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: { fontSize: 22 },
  mealName: { fontSize: 16, fontWeight: '700', color: colors.text },
  idea: { fontSize: 15, color: colors.textMuted, lineHeight: 22 },
  portions: {
    backgroundColor: colors.primarySofter,
    borderRadius: 16,
    padding: 18,
    marginTop: 2,
    marginBottom: 14,
  },
  portionsHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  portionsTitle: { fontSize: 15, fontWeight: '700', color: colors.primary },
  portionsText: { fontSize: 14, color: colors.text, lineHeight: 21 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 6 },
  disclaimer: {
    flex: 1,
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
  },
})

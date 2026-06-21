import { useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { NutritionNeeds } from '../types'
import { formatCalorieRange, totalWaterCups, drinkWaterCups } from '../lib/nutrition'
import { colors, radius, shadow } from '../lib/theme'
import { NUTRIENT_INFO } from '../data/nutrientInfo'

interface Row {
  icon: string
  label: string
  value: string
  unit: string
  note?: string
}

interface Section {
  title: string
  rows: Row[]
  why?: boolean // show a "why does this matter?" explainer (micronutrients)
}

// Honest, paediatrician-framed explainer for the vitamins & minerals section.
const MICRO_WHY = {
  title: 'Why hit your micronutrients?',
  body:
    "Vitamins and minerals don't give energy like calories do — but the body can't build " +
    'bone, carry oxygen, fire the immune system, or grow without them. Children especially ' +
    "are building a body in real time, so steady daily amounts matter: shortfalls in iron, " +
    'calcium, vitamin D, or zinc can quietly affect growth, energy, focus, and development.\n\n' +
    "You don't need to nail every number every day. Aim for variety across the week — a " +
    'colourful, mixed diet covers most of these targets on its own. Use the numbers as a guide ' +
    'to spot gaps, not a scorecard.',
  sources:
    'National Academies Dietary Reference Intakes · NIH Office of Dietary Supplements. ' +
    'For specific concerns or any supplement, talk to your paediatrician.',
}

function buildSections(n: NutritionNeeds): Section[] {
  const energy: Row[] = [
    { icon: '🔥', label: 'Calories', value: formatCalorieRange(n.calories), unit: 'kcal/day', note: 'estimated range' },
    { icon: '🥩', label: 'Protein', value: String(n.protein), unit: 'g/day' },
    {
      icon: '🥑',
      label: 'Fat',
      value: n.fatMin === n.fatMax ? String(n.fatMin) : `${n.fatMin}–${n.fatMax}`,
      unit: 'g/day',
      note: n.fatMin === n.fatMax ? undefined : 'healthy range',
    },
    { icon: '🍞', label: 'Carbohydrates', value: String(n.carbs), unit: 'g/day' },
    ...(n.fiber != null
      ? [{ icon: '🌾', label: 'Fiber', value: String(n.fiber), unit: 'g/day' }]
      : []),
    {
      icon: '💧',
      label: 'Water',
      value: n.water.toFixed(1),
      unit: 'L/day',
      note: `≈ ${totalWaterCups(n.water)} cups total · ~${drinkWaterCups(n.water)} from drinks`,
    },
  ]

  const micros: Row[] = [
    { icon: '🦴', label: 'Calcium', value: String(n.calcium), unit: 'mg/day' },
    { icon: '🩸', label: 'Iron', value: String(n.iron), unit: 'mg/day' },
    { icon: '☀️', label: 'Vitamin D', value: String(n.vitaminD), unit: 'IU/day' },
    { icon: '🥕', label: 'Vitamin A', value: String(n.vitaminA), unit: 'µg/day' },
    { icon: '🍊', label: 'Vitamin C', value: String(n.vitaminC), unit: 'mg/day' },
    { icon: '🥗', label: 'Zinc', value: String(n.zinc), unit: 'mg/day' },
    { icon: '🍌', label: 'Potassium', value: String(n.potassium), unit: 'mg/day' },
  ]

  const limits: Row[] = [
    {
      icon: '🧈',
      label: 'Saturated fat',
      value: n.saturatedFatMax != null ? `< ${n.saturatedFatMax}` : 'minimise',
      unit: n.saturatedFatMax != null ? 'g/day' : '',
    },
    {
      icon: '🍬',
      label: 'Added sugars',
      value: n.addedSugarMax != null ? `< ${n.addedSugarMax}` : 'avoid',
      unit: n.addedSugarMax != null ? 'g/day' : 'under age 2',
    },
    ...(n.sodiumLimit != null
      ? [{ icon: '🧂', label: 'Sodium', value: `< ${n.sodiumLimit}`, unit: 'mg/day' }]
      : []),
  ]

  return [
    { title: 'Energy & macronutrients', rows: energy },
    { title: 'Key vitamins & minerals', rows: micros, why: true },
    { title: 'Daily limits', rows: limits },
  ]
}

interface Props {
  needs: NutritionNeeds
}

export default function NutritionPanel({ needs }: Props) {
  const sections = buildSections(needs)
  const [selected, setSelected] = useState<string | null>(null)
  const [whyOpen, setWhyOpen] = useState(false)
  const info = selected ? NUTRIENT_INFO[selected] : null

  return (
    <View>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>Age group: {needs.ageGroup}</Text>
      </View>

      {sections.map((section) => (
        <View key={section.title} style={styles.card}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.why && (
              <Pressable
                style={styles.whyBtn}
                onPress={() => setWhyOpen(true)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Why hit your micronutrients?"
              >
                <Text style={styles.whyText}>Why?</Text>
              </Pressable>
            )}
          </View>
          {section.rows.map((row, i) => (
            <Pressable
              key={row.label}
              style={[styles.row, i === section.rows.length - 1 && styles.rowLast]}
              onPress={() => NUTRIENT_INFO[row.label] && setSelected(row.label)}
              accessibilityRole="button"
              accessibilityLabel={`${row.label}: ${row.value} ${row.unit}. Tap to learn more.`}
            >
              <Text style={styles.icon}>{row.icon}</Text>
              <View style={styles.rowLeft}>
                <Text style={styles.label}>{row.label}</Text>
                {row.note && <Text style={styles.note}>{row.note}</Text>}
              </View>
              <View style={styles.rowRight}>
                <Text style={styles.value}>{row.value}</Text>
                {!!row.unit && <Text style={styles.unit}>{row.unit}</Text>}
              </View>
              <Text style={styles.infoMark}>ⓘ</Text>
            </Pressable>
          ))}
        </View>
      ))}

      <Text style={styles.disclaimer}>
        Tap any nutrient to learn what it does. Based on the National Academies
        Dietary Reference Intakes and the Dietary Guidelines for Americans —
        general estimates only. Always consult a paediatrician for personalised
        advice.
      </Text>

      <Modal
        visible={info != null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setSelected(null)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            {info && (
              <>
                <Text style={styles.sheetTitle}>{info.title}</Text>
                <Text style={styles.sheetBody}>{info.body}</Text>
                {info.sources && (
                  <View style={styles.sourcesBox}>
                    <Text style={styles.sourcesLabel}>Good sources</Text>
                    <Text style={styles.sourcesText}>{info.sources}</Text>
                  </View>
                )}
                <Pressable style={styles.closeBtn} onPress={() => setSelected(null)}>
                  <Text style={styles.closeBtnText}>Got it</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={whyOpen} transparent animationType="fade" onRequestClose={() => setWhyOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setWhyOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>{MICRO_WHY.title}</Text>
            <Text style={styles.sheetBody}>{MICRO_WHY.body}</Text>
            <View style={styles.sourcesBox}>
              <Text style={styles.sourcesLabel}>Sources</Text>
              <Text style={styles.sourcesText}>{MICRO_WHY.sources}</Text>
            </View>
            <Pressable style={styles.closeBtn} onPress={() => setWhyOpen(false)}>
              <Text style={styles.closeBtnText}>Got it</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: colors.primarySoft,
    borderRadius: 20,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 14,
  },
  badgeText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 14,
    ...shadow,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  whyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  whyText: { fontSize: 12, fontWeight: '800', color: colors.primary },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0, paddingBottom: 2 },
  icon: { fontSize: 20, width: 30 },
  rowLeft: { flex: 1 },
  label: { fontSize: 15, color: colors.text, fontWeight: '500' },
  note: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  rowRight: { alignItems: 'flex-end' },
  value: { fontSize: 16, fontWeight: '700', color: colors.primary },
  unit: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  infoMark: { fontSize: 13, color: colors.placeholder, marginLeft: 10 },
  disclaimer: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(27, 42, 36, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 24,
    paddingBottom: 34,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 10,
  },
  sheetBody: {
    fontSize: 15,
    color: colors.textMuted,
    lineHeight: 22,
  },
  sourcesBox: {
    backgroundColor: colors.primarySofter,
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
  },
  sourcesLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  sourcesText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  closeBtn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 22,
  },
  closeBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
})

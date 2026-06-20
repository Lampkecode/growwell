import { StyleSheet, Text, View } from 'react-native'
import { Allergen } from '../types'
import { getFoodGuide } from '../lib/foods'
import { ALLERGEN_OPTIONS } from '../data/allergens'
import { colors, radius, shadow } from '../lib/theme'
import Chip from './Chip'

function allergenLabel(a: Allergen): string {
  return ALLERGEN_OPTIONS.find((o) => o.value === a)?.label ?? a
}

interface Props {
  birthDate: string
  allergens: Allergen[]
  hideHeading?: boolean
}

export default function FoodSuggestions({ birthDate, allergens, hideHeading }: Props) {
  const guide = getFoodGuide(birthDate, allergens)

  return (
    <View style={styles.wrap}>
      {!hideHeading && <Text style={styles.heading}>Suggested foods</Text>}

      {allergens.length > 0 && (
        <View style={styles.allergyRow}>
          <Text style={styles.allergyLabel}>Avoiding:</Text>
          {allergens.map((a) => (
            <Chip key={a} label={allergenLabel(a)} />
          ))}
        </View>
      )}

      {guide.milkPrimary && (
        <View style={styles.milkCard}>
          <Text style={styles.milkEmoji}>🍼</Text>
          <Text style={styles.milkTitle}>Breast milk or formula only</Text>
          <Text style={styles.milkBody}>
            At this age, milk provides complete nutrition. Solid foods usually
            start around 6 months.
          </Text>
        </View>
      )}

      {guide.safetyNote && (
        <View style={styles.safety}>
          <Text style={styles.safetyIcon}>⚠️</Text>
          <Text style={styles.safetyText}>{guide.safetyNote}</Text>
        </View>
      )}

      {guide.foods.length > 0 && (
        <View style={styles.card}>
          {guide.foods.map((food, i) => (
            <View
              key={food.name}
              style={[styles.row, i === guide.foods.length - 1 && styles.rowLast]}
            >
              <Text style={styles.foodEmoji}>{food.emoji}</Text>
              <View style={styles.foodInfo}>
                <Text style={styles.foodName}>{food.name}</Text>
                {food.note && <Text style={styles.foodNote}>{food.note}</Text>}
                <View style={styles.tags}>
                  {food.nutrients.map((n) => (
                    <Chip key={n} label={n} />
                  ))}
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {guide.hiddenCount > 0 && (
        <Text style={styles.hidden}>
          {guide.hiddenCount} food
          {guide.hiddenCount === 1 ? '' : 's'} hidden based on this child’s
          allergies.
        </Text>
      )}

      <Text style={styles.disclaimer}>
        Introduce new foods and allergens one at a time. For diagnosed allergies
        or any reaction, follow your paediatrician’s advice.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { marginTop: 8 },
  heading: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  allergyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  allergyLabel: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
  milkCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 20,
    alignItems: 'center',
    marginBottom: 14,
    ...shadow,
  },
  milkEmoji: { fontSize: 40, marginBottom: 8 },
  milkTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
    textAlign: 'center',
  },
  milkBody: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  safety: {
    flexDirection: 'row',
    backgroundColor: colors.warnSoft,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },
  safetyIcon: { fontSize: 16, marginRight: 8 },
  safetyText: {
    flex: 1,
    fontSize: 13,
    color: colors.warn,
    lineHeight: 19,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 12,
    ...shadow,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0, paddingBottom: 2 },
  foodEmoji: { fontSize: 24, width: 36 },
  foodInfo: { flex: 1 },
  foodName: { fontSize: 15, fontWeight: '600', color: colors.text },
  foodNote: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 1,
    marginBottom: 4,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  hidden: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 10,
  },
  disclaimer: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
  },
})

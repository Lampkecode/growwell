import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Child } from '../types'
import { ageInMonths } from '../lib/nutrition'
import { avatarColors, colors, shadow } from '../lib/theme'
import { formatWeight } from '../lib/utils'
import { WeightUnit } from '../lib/settings'
import Chip from './Chip'

function formatAge(birthDate: string): string {
  const months = ageInMonths(birthDate)
  if (months < 1) return 'Newborn'
  if (months < 12) return `${months} month${months !== 1 ? 's' : ''}`
  const years = Math.floor(months / 12)
  const rem = months % 12
  if (rem === 0) return `${years} year${years !== 1 ? 's' : ''}`
  return `${years}y ${rem}m`
}

interface Props {
  child: Child
  onPress: () => void
  onLongPress?: () => void
  onMenu?: () => void
  weightUnit?: WeightUnit
}

export default function ChildCard({ child, onPress, onLongPress, onMenu, weightUnit = 'kg' }: Props) {
  const sexLabel = child.sex === 'male' ? 'Boy' : 'Girl'
  const av = avatarColors(child.name)

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={250}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`${child.name}, ${formatAge(child.birth_date)}, ${formatWeight(child.weight_kg, weightUnit)}, ${sexLabel}`}
      accessibilityHint="Opens daily nutrition targets. Long-press for options."
    >
      {child.photoUri ? (
        <Image source={{ uri: child.photoUri }} style={[styles.avatarPhoto, { borderColor: av.fg }]} />
      ) : (
        <View style={[styles.avatar, { backgroundColor: av.bg, borderColor: av.fg }]}>
          <Text style={[styles.avatarText, { color: av.fg }]}>
            {child.name.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.name}>{child.name}</Text>
        <View style={styles.chips}>
          <Chip label={formatAge(child.birth_date)} />
          <Chip label={formatWeight(child.weight_kg, weightUnit)} />
          <Chip label={sexLabel} />
        </View>
      </View>
      {onMenu ? (
        <Pressable
          onPress={onMenu}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel={`Options for ${child.name}`}
          style={styles.menuBtn}
        >
          <Ionicons name="ellipsis-vertical" size={20} color={colors.textMuted} />
        </Pressable>
      ) : (
        <Ionicons name="chevron-forward" size={18} color={colors.textFaint} style={styles.chevron} />
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...shadow,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 2,
  },
  avatarPhoto: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 14,
    borderWidth: 2,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chevron: {
    marginLeft: 8,
  },
  menuBtn: {
    marginLeft: 8,
    padding: 4,
  },
})

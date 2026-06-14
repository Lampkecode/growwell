import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Child } from '../types'
import { ageInMonths } from '../lib/nutrition'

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
}

export default function ChildCard({ child, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{child.name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{child.name}</Text>
        <Text style={styles.detail}>{formatAge(child.birth_date)}</Text>
        <Text style={styles.detail}>{child.weight_kg} kg</Text>
      </View>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#D8F3DC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#2D6A4F',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1B2A24',
    marginBottom: 2,
  },
  detail: {
    fontSize: 14,
    color: '#5A7368',
    lineHeight: 20,
  },
  arrow: {
    fontSize: 24,
    color: '#52B788',
    marginLeft: 8,
  },
})

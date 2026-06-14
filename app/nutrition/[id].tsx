import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { getChildById, deleteChild } from '../../lib/storage'
import { getNutritionNeeds, ageInMonths } from '../../lib/nutrition'
import { Child, NutritionNeeds } from '../../types'
import NutritionPanel from '../../components/NutritionPanel'

function formatAge(birthDate: string): string {
  const months = ageInMonths(birthDate)
  if (months < 1) return 'Newborn'
  if (months < 12) return `${months} month${months !== 1 ? 's' : ''} old`
  const years = Math.floor(months / 12)
  const rem = months % 12
  if (rem === 0) return `${years} year${years !== 1 ? 's' : ''} old`
  return `${years}y ${rem}m old`
}

export default function NutritionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [child, setChild] = useState<Child | null>(null)
  const [needs, setNeeds] = useState<NutritionNeeds | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getChildById(id).then((c) => {
      if (c) {
        setChild(c)
        setNeeds(getNutritionNeeds(c.birth_date, c.weight_kg, c.sex, c.activity_level))
      }
      setLoading(false)
    })
  }, [id])

  async function handleDelete() {
    Alert.alert(
      'Remove child',
      `Are you sure you want to remove ${child?.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await deleteChild(id)
            router.back()
          },
        },
      ]
    )
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2D6A4F" />
      </View>
    )
  }

  if (!child || !needs) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Profile not found.</Text>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.childHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{child.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View>
          <Text style={styles.childName}>{child.name}</Text>
          <Text style={styles.childDetail}>{formatAge(child.birth_date)}</Text>
          <Text style={styles.childDetail}>{child.weight_kg} kg</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Daily Nutrition Targets</Text>
      <NutritionPanel needs={needs} />

      <Pressable style={styles.editBtn} onPress={() => router.push(`/edit-child/${id}`)}>
        <Text style={styles.editBtnText}>Edit profile</Text>
      </Pressable>

      <Pressable style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteBtnText}>Remove child profile</Text>
      </Pressable>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4FAF6',
  },
  content: {
    padding: 20,
    paddingBottom: 48,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4FAF6',
  },
  notFound: {
    fontSize: 16,
    color: '#5A7368',
  },
  childHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#D8F3DC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#2D6A4F',
  },
  childName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1B2A24',
    marginBottom: 2,
  },
  childDetail: {
    fontSize: 14,
    color: '#5A7368',
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1B2A24',
    marginBottom: 12,
  },
  editBtn: {
    marginTop: 32,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D4ECD9',
    paddingVertical: 14,
    alignItems: 'center',
  },
  editBtnText: {
    color: '#2D6A4F',
    fontSize: 15,
    fontWeight: '700',
  },
  deleteBtn: {
    marginTop: 12,
    alignItems: 'center',
    paddingVertical: 10,
  },
  deleteBtnText: {
    color: '#D64045',
    fontSize: 14,
    fontWeight: '600',
  },
})

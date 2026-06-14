import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useCallback, useState } from 'react'
import { useFocusEffect, useRouter } from 'expo-router'
import { getChildren, deleteChild } from '../lib/storage'
import { addSampleChildren } from '../lib/sampleData'
import { getSettings, updateSettings, SortBy, WeightUnit } from '../lib/settings'
import { Child } from '../types'
import ChildCard from '../components/ChildCard'
import Fab from '../components/Fab'
import Segmented from '../components/Segmented'
import { colors, shadow } from '../lib/theme'

function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning 👋'
  if (h < 18) return 'Good afternoon 👋'
  return 'Good evening 👋'
}

export default function HomeScreen() {
  const [children, setChildren] = useState<Child[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showWelcome, setShowWelcome] = useState(false)
  const [sortBy, setSortBy] = useState<SortBy>('recent')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')
  const router = useRouter()

  const load = useCallback(async () => {
    const data = await getChildren()
    setChildren(data)
  }, [])

  useFocusEffect(
    useCallback(() => {
      load().then(() => setLoading(false))
      getSettings().then((s) => {
        setShowWelcome(!s.seenWelcome)
        setSortBy(s.sortBy)
        setWeightUnit(s.weightUnit)
      })
    }, [load])
  )

  const sorted = [...children].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name)
    if (sortBy === 'age') return b.birth_date.localeCompare(a.birth_date) // youngest first
    return b.created_at.localeCompare(a.created_at) // most recent first
  })

  async function dismissWelcome() {
    setShowWelcome(false)
    await updateSettings({ seenWelcome: true })
  }

  async function onRefresh() {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  async function loadSamples() {
    await addSampleChildren()
    await load()
  }

  async function changeSort(value: SortBy) {
    setSortBy(value)
    await updateSettings({ sortBy: value })
  }

  function onCardLongPress(child: Child) {
    Alert.alert(child.name, 'What would you like to do?', [
      { text: 'Edit profile', onPress: () => router.push(`/edit-child/${child.id}`) },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Remove child', `Remove ${child.name}?`, [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Remove',
              style: 'destructive',
              onPress: async () => {
                await deleteChild(child.id)
                await load()
              },
            },
          ]),
      },
      { text: 'Cancel', style: 'cancel' },
    ])
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  const hasChildren = children.length > 0

  return (
    <View style={styles.container}>
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChildCard
            child={item}
            weightUnit={weightUnit}
            onPress={() => router.push(`/nutrition/${item.id}`)}
            onLongPress={() => onCardLongPress(item)}
            onMenu={() => onCardLongPress(item)}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListHeaderComponent={
          <View>
            {showWelcome && (
              <View style={styles.welcome}>
                <Text style={styles.welcomeTitle}>👋 Welcome to KidNutri</Text>
                <Text style={styles.welcomeText}>
                  Add your child's details to get daily nutrition targets and
                  food ideas based on official guidance. These are general
                  estimates — always consult your paediatrician for advice.
                </Text>
                <Pressable style={styles.welcomeBtn} onPress={dismissWelcome}>
                  <Text style={styles.welcomeBtnText}>Got it</Text>
                </Pressable>
              </View>
            )}
            {hasChildren && (
              <View style={styles.header}>
                <Text style={styles.headerTitle}>{greeting()}</Text>
                <Text style={styles.headerHint}>Tap a child for today's view.</Text>
                {children.length >= 2 && (
                  <>
                    <View style={styles.sortRow}>
                      <Segmented<SortBy>
                        value={sortBy}
                        onChange={changeSort}
                        options={[
                          { label: 'Recent', value: 'recent' },
                          { label: 'Name', value: 'name' },
                          { label: 'Age', value: 'age' },
                        ]}
                      />
                    </View>
                    <Pressable style={styles.compareBtn} onPress={() => router.push('/compare')}>
                      <Text style={styles.compareBtnText}>⇄ Compare profiles</Text>
                    </Pressable>
                  </>
                )}
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>👶</Text>
            <Text style={styles.emptyTitle}>No children yet</Text>
            <Text style={styles.emptyText}>
              Tap <Text style={styles.emptyBold}>＋ Add child</Text> to create your first profile and
              get personalised nutrition guidance.
            </Text>
            <Pressable style={styles.sampleBtn} onPress={loadSamples}>
              <Text style={styles.sampleBtnText}>Add example profiles</Text>
            </Pressable>
          </View>
        }
      />
      <Fab label="Add child" onPress={() => router.push('/add-child')} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  list: {
    padding: 20,
    paddingBottom: 110,
    flexGrow: 1,
  },
  welcome: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  welcomeTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 6,
  },
  welcomeText: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 20,
    marginBottom: 14,
  },
  welcomeBtn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 18,
  },
  welcomeBtnText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  header: {
    marginBottom: 4,
    paddingBottom: 12,
  },
  sortRow: {
    marginTop: 14,
    marginBottom: -8,
  },
  compareBtn: {
    alignSelf: 'flex-start',
    marginTop: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  compareBtnText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 2,
  },
  headerHint: {
    fontSize: 14,
    color: colors.textMuted,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingBottom: 80,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 24,
  },
  emptyBold: {
    fontWeight: '700',
    color: colors.primary,
  },
  sampleBtn: {
    marginTop: 24,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  sampleBtnText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
})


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
import { Ionicons } from '@expo/vector-icons'
import { getChildren, deleteChild } from '../lib/storage'
import { getIntake } from '../lib/intake'
import { addSampleChildren, addTJTestChild } from '../lib/sampleData'
import { getSettings, updateSettings, SortBy, WeightUnit } from '../lib/settings'
import {
  buildAlerts,
  buildGrowthHighlights,
  OverviewAlert,
  GrowthHighlight,
} from '../lib/overview'
import { Child } from '../types'
import ChildCard from '../components/ChildCard'
import Fab from '../components/Fab'
import Segmented from '../components/Segmented'
import { avatarColors, colors, shadow } from '../lib/theme'

function ordinalLabel(p: number): string {
  const n = Math.round(p)
  const v = n % 100
  const s = ['th', 'st', 'nd', 'rd']
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`
}

const TREND_META = {
  up: { icon: 'arrow-up' as const, color: colors.accent, label: 'rising' },
  down: { icon: 'arrow-down' as const, color: colors.warn, label: 'easing' },
  flat: { icon: 'remove' as const, color: colors.textMuted, label: 'steady' },
}

function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning 👋'
  if (h < 18) return 'Good afternoon 👋'
  return 'Good evening 👋'
}

export default function HomeScreen() {
  const [children, setChildren] = useState<Child[]>([])
  const [alerts, setAlerts] = useState<OverviewAlert[]>([])
  const [highlights, setHighlights] = useState<GrowthHighlight[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showWelcome, setShowWelcome] = useState(false)
  const [sortBy, setSortBy] = useState<SortBy>('recent')
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')
  const router = useRouter()

  const load = useCallback(async () => {
    const data = await getChildren()
    setChildren(data)
    setHighlights(buildGrowthHighlights(data))
    // Which children have nothing logged today → feeds the attention list.
    const unlogged = new Set<string>()
    await Promise.all(
      data.map(async (c) => {
        const entries = await getIntake(c.id)
        if (entries.length === 0) unlogged.add(c.id)
      })
    )
    setAlerts(buildAlerts(data, unlogged))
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

  async function loadTJ() {
    await addTJTestChild()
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
                <Text style={styles.welcomeTitle}>👋 Welcome to GrowWell</Text>
                <Text style={styles.welcomeText}>
                  Add your child's details to get daily nutrition targets and
                  food ideas based on official guidance. These are general
                  estimates — always consult your paediatrician for advice.
                </Text>
                <Pressable
                  style={styles.welcomeBtn}
                  onPress={dismissWelcome}
                  accessibilityRole="button"
                  accessibilityLabel="Dismiss welcome message"
                >
                  <Text style={styles.welcomeBtnText}>Got it</Text>
                </Pressable>
              </View>
            )}
            {hasChildren && (
              <View style={styles.header}>
                <Text style={styles.headerTitle}>{greeting()}</Text>
                <Text style={styles.headerHint}>Here's how everyone's doing.</Text>
              </View>
            )}

            {hasChildren && alerts.length > 0 && (
              <View style={styles.attnCard}>
                <Text style={styles.sectionTitle}>Needs attention</Text>
                {alerts.map((a) => (
                  <Pressable
                    key={a.id}
                    style={styles.attnRow}
                    onPress={() => router.push(`/nutrition/${a.childId}`)}
                    accessibilityRole="button"
                    accessibilityLabel={a.message}
                  >
                    <View
                      style={[
                        styles.attnDot,
                        { backgroundColor: a.severity === 'warn' ? colors.warn : colors.accent },
                      ]}
                    />
                    <Text style={styles.attnText}>{a.message}</Text>
                    <Ionicons name="chevron-forward" size={16} color={colors.textFaint} />
                  </Pressable>
                ))}
              </View>
            )}

            {hasChildren && highlights.length > 0 && (
              <View style={styles.ghCard}>
                <Text style={styles.sectionTitle}>Growth highlights</Text>
                {highlights.map((h) => {
                  const t = h.trend ? TREND_META[h.trend] : null
                  const av = avatarColors(h.name)
                  return (
                    <Pressable
                      key={h.childId}
                      style={styles.ghRow}
                      onPress={() => router.push(`/growth/${h.childId}`)}
                      accessibilityRole="button"
                      accessibilityLabel={`${h.name}, ${ordinalLabel(h.percentile)} percentile weight${t ? `, ${t.label}` : ''}`}
                    >
                      <View style={[styles.ghAvatar, { backgroundColor: av.bg }]}>
                        <Text style={[styles.ghAvatarText, { color: av.fg }]}>
                          {h.name.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <Text style={styles.ghName}>{h.name}</Text>
                      <Text style={styles.ghPct}>{ordinalLabel(h.percentile)} pct</Text>
                      {t && (
                        <View style={styles.ghTrend}>
                          <Ionicons name={t.icon} size={15} color={t.color} />
                          <Text style={[styles.ghTrendText, { color: t.color }]}>{t.label}</Text>
                        </View>
                      )}
                    </Pressable>
                  )
                })}
                <Text style={styles.ghNote}>
                  Weight-for-age vs CDC charts. Trend follows each child's own curve.
                </Text>
              </View>
            )}

            {hasChildren && (
              <View style={styles.header}>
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
                    <Pressable
                      style={styles.compareBtn}
                      onPress={() => router.push('/compare')}
                      accessibilityRole="button"
                      accessibilityLabel="Compare profiles"
                    >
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
            <Pressable
              style={styles.sampleBtn}
              onPress={loadSamples}
              accessibilityRole="button"
              accessibilityLabel="Add example profiles"
            >
              <Text style={styles.sampleBtnText}>Add example profiles</Text>
            </Pressable>
            <Pressable
              style={[styles.sampleBtn, { marginTop: 10 }]}
              onPress={loadTJ}
              accessibilityRole="button"
              accessibilityLabel="Add TJ test child"
            >
              <Text style={styles.sampleBtnText}>Add TJ (test child)</Text>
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
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  attnCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    ...shadow,
  },
  attnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
  },
  attnDot: { width: 8, height: 8, borderRadius: 4 },
  attnText: { flex: 1, fontSize: 14, color: colors.text, fontWeight: '600' },
  ghCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    ...shadow,
  },
  ghRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  ghAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghAvatarText: { fontSize: 14, fontWeight: '800' },
  ghName: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text },
  ghPct: { fontSize: 14, fontWeight: '700', color: colors.primary },
  ghTrend: { flexDirection: 'row', alignItems: 'center', gap: 3, width: 64, justifyContent: 'flex-end' },
  ghTrendText: { fontSize: 12, fontWeight: '600' },
  ghNote: { fontSize: 11, color: colors.textFaint, lineHeight: 16, marginTop: 8 },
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


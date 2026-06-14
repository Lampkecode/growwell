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
import { Child } from '../types'
import ChildCard from '../components/ChildCard'
import Fab from '../components/Fab'
import { colors } from '../lib/theme'

export default function HomeScreen() {
  const [children, setChildren] = useState<Child[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const router = useRouter()

  const load = useCallback(async () => {
    const data = await getChildren()
    setChildren(data)
  }, [])

  useFocusEffect(
    useCallback(() => {
      load().then(() => setLoading(false))
    }, [load])
  )

  async function onRefresh() {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  async function loadSamples() {
    await addSampleChildren()
    await load()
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
        data={children}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChildCard
            child={item}
            onPress={() => router.push(`/nutrition/${item.id}`)}
            onLongPress={() => onCardLongPress(item)}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListHeaderComponent={
          hasChildren ? (
            <View style={styles.header}>
              <Text style={styles.headerTitle}>
                {children.length} {children.length === 1 ? 'profile' : 'profiles'}
              </Text>
              <Text style={styles.headerHint}>
                Tap a child for their targets · long-press for quick options.
              </Text>
            </View>
          ) : null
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
  header: {
    marginBottom: 4,
    paddingBottom: 12,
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


import { useRouter } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { colors } from '../lib/theme'

type NavItem = { icon: keyof typeof Ionicons.glyphMap; label: string; route: string }

// The child's main sections, always reachable from a bar pinned to the bottom of
// the child page.
const ITEMS: NavItem[] = [
  { icon: 'restaurant-outline', label: 'Log food', route: 'log-food' },
  { icon: 'fast-food-outline', label: 'Meals', route: 'meal-plan' },
  { icon: 'trending-up-outline', label: 'Growth', route: 'growth' },
  { icon: 'cart-outline', label: 'Shopping', route: 'shopping' },
  { icon: 'create-outline', label: 'Edit', route: 'edit-child' },
]

export default function ChildNavBar({ childId }: { childId: string }) {
  const router = useRouter()
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {ITEMS.map((item) => (
        <Pressable
          key={item.route}
          style={styles.item}
          onPress={() => router.push(`/${item.route}/${childId}`)}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          hitSlop={6}
        >
          <Ionicons name={item.icon} size={22} color={colors.textMuted} />
          <Text style={styles.label}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
    paddingHorizontal: 4,
  },
  item: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 2 },
  label: { fontSize: 11, fontWeight: '600', color: colors.textMuted },
})

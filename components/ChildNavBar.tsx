import { usePathname, useRouter } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { colors, radius, space } from '../lib/theme'

type NavItem = {
  icon: keyof typeof Ionicons.glyphMap
  iconActive: keyof typeof Ionicons.glyphMap
  label: string
  route: string
}

// The child's main sections, pinned to a tab bar at the bottom of every spoke.
// The hub ("nutrition") is the home base; the rest are quick jumps. The bar
// lights up the section you're in (Discord-style pill behind the active icon),
// so it reads as a real tab bar even though navigation is hub-and-spoke.
const ITEMS: NavItem[] = [
  { icon: 'home-outline', iconActive: 'home', label: 'Hub', route: 'nutrition' },
  { icon: 'restaurant-outline', iconActive: 'restaurant', label: 'Log', route: 'log-food' },
  { icon: 'fast-food-outline', iconActive: 'fast-food', label: 'Meals', route: 'meal-plan' },
  { icon: 'trending-up-outline', iconActive: 'trending-up', label: 'Growth', route: 'growth' },
  { icon: 'cart-outline', iconActive: 'cart', label: 'Shop', route: 'shopping' },
]

export default function ChildNavBar({ childId }: { childId: string }) {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  // Pathname looks like "/log-food/123"; the first segment is the section.
  const section = usePathname().split('/')[1] ?? ''

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {ITEMS.map((item) => {
        const active = item.route === section
        return (
          <Pressable
            key={item.route}
            style={styles.item}
            onPress={() => {
              if (active) return
              const target = `/${item.route}/${childId}`
              // The hub (nutrition) is the child's base screen. Hub → spoke
              // PUSHES (so Back returns to the hub); spoke → spoke REPLACES (so
              // tabs don't stack); the Hub tab NAVIGATES back to the existing
              // hub rather than stacking a new one.
              if (item.route === 'nutrition') router.navigate(target)
              else if (section === 'nutrition') router.push(target)
              else router.replace(target)
            }}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: active }}
            hitSlop={6}
          >
            <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
              <Ionicons
                name={active ? item.iconActive : item.icon}
                size={22}
                color={active ? colors.pop : colors.textMuted}
              />
            </View>
            <Text style={[styles.label, active && styles.labelActive]}>{item.label}</Text>
            <View style={[styles.tick, active && styles.tickActive]} />
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: space.sm,
    paddingHorizontal: space.xs,
  },
  item: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 2 },
  // Discord-style capsule that fills with the coral spark behind the active tab.
  iconWrap: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'transparent',
  },
  iconWrapActive: { backgroundColor: colors.popSoft },
  label: { fontSize: 11, fontWeight: '600', color: colors.textMuted },
  labelActive: { color: colors.pop, fontWeight: '700' },
  // A short ruler-tick under the active tab — echoes the TickLabel eyebrow motif.
  tick: { width: 14, height: 2, borderRadius: 1, marginTop: 3, backgroundColor: 'transparent' },
  tickActive: { backgroundColor: colors.pop },
})

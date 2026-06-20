import { useEffect, useState } from 'react'
import { Stack, useRouter, type ErrorBoundaryProps } from 'expo-router'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { Ionicons } from '@expo/vector-icons'
import * as Notifications from 'expo-notifications'
import { colors } from '../lib/theme'
import { useAppFonts, FONT_FAMILY } from '../lib/fonts'
import { runMigrations } from '../lib/migrations'
import Toast from '../components/Toast'
import KeyboardDoneBar from '../components/KeyboardDoneBar'
import BootSplash from '../components/BootSplash'
import SubscriptionProvider from '../components/SubscriptionProvider'
import PremiumGate from '../components/PremiumGate'
import Logo from '../components/Logo'

function HomeHeaderTitle() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Logo size={28} />
      <Text style={{ fontSize: 18, fontWeight: '700', fontFamily: FONT_FAMILY.bold, color: colors.primary }}>
        GrowWell
      </Text>
    </View>
  )
}

// Honour the system Dynamic Type setting, but cap how far text can grow so the
// largest accessibility sizes still enlarge the UI without shattering dense rows,
// chips, and number-heavy cards. Applies app-wide via the component defaults.
function capFontScaling(Comp: typeof Text | typeof TextInput, cap: number) {
  const c = Comp as unknown as { defaultProps?: Record<string, unknown> }
  c.defaultProps = { ...(c.defaultProps ?? {}), maxFontSizeMultiplier: cap }
}
capFontScaling(Text, 1.3)
capFontScaling(TextInput, 1.3)

// Show reminders even while the app is foregrounded.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
})

const baseHeader = {
  headerStyle: { backgroundColor: colors.bg },
  headerTintColor: colors.primary,
  headerTitleStyle: { fontWeight: '700' as const, fontFamily: FONT_FAMILY.bold },
  headerShadowVisible: false,
}

// App-wide error boundary (Expo Router picks up this named export). Instead of a
// blank crash, a parent sees a calm recovery screen with a Try again button.
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={errStyles.container}>
      <Logo size={72} />
      <Text style={errStyles.title}>Something went wrong</Text>
      <Text style={errStyles.body}>
        GrowWell hit an unexpected error. Your data is safe on your device — try again, or
        reopen the app.
      </Text>
      <Pressable
        style={errStyles.btn}
        onPress={retry}
        accessibilityRole="button"
        accessibilityLabel="Try again"
      >
        <Text style={errStyles.btnText}>Try again</Text>
      </Pressable>
      {!!error?.message && <Text style={errStyles.detail}>{error.message}</Text>}
    </View>
  )
}

const errStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 16 },
  body: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 8,
  },
  btn: {
    marginTop: 24,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  btnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  detail: { fontSize: 12, color: colors.textFaint, marginTop: 24, textAlign: 'center' },
})

export default function RootLayout() {
  const router = useRouter()
  const [fontsLoaded] = useAppFonts()

  // Bring stored data up to the current schema before any screen reads it. If a
  // migration fails we still let the app open rather than locking the user out;
  // the ErrorBoundary catches anything fatal downstream.
  const [migrated, setMigrated] = useState(false)
  useEffect(() => {
    runMigrations()
      .catch(() => {})
      .finally(() => setMigrated(true))
  }, [])

  if (!fontsLoaded || !migrated) return <BootSplash />

  return (
    <SubscriptionProvider>
      <StatusBar style="light" />
      <PremiumGate>
        <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen
          name="index"
          options={{
            headerShown: true,
            headerTitle: () => <HomeHeaderTitle />,
            ...baseHeader,
            headerRight: () => (
              <View style={{ flexDirection: 'row', gap: 18 }}>
                <Pressable
                  onPress={() => router.push('/learn')}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel="Learn — trusted reading"
                >
                  <Ionicons name="newspaper-outline" size={22} color={colors.primary} />
                </Pressable>
                <Pressable
                  onPress={() => router.push('/about')}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel="About and sources"
                >
                  <Ionicons name="information-circle-outline" size={24} color={colors.primary} />
                </Pressable>
                <Pressable
                  onPress={() => router.push('/settings')}
                  hitSlop={12}
                  accessibilityRole="button"
                  accessibilityLabel="Settings"
                >
                  <Ionicons name="settings-outline" size={22} color={colors.primary} />
                </Pressable>
              </View>
            ),
          }}
        />
        <Stack.Screen
          name="add-child"
          options={{
            headerShown: true,
            presentation: 'modal',
            title: 'Add Profile',
            ...baseHeader,
            headerLeft: () => (
              <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button">
                <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="nutrition/[id]"
          options={{
            headerShown: true,
            title: 'Nutrition Guide',
            headerBackTitle: 'Home',
            ...baseHeader,
          }}
        />
        <Stack.Screen
          name="edit-child/[id]"
          options={{
            headerShown: true,
            title: 'Edit Profile',
            headerBackTitle: 'Back',
            ...baseHeader,
          }}
        />
        <Stack.Screen
          name="about"
          options={{
            headerShown: true,
            title: 'About & Sources',
            headerBackTitle: 'Back',
            ...baseHeader,
          }}
        />
        <Stack.Screen
          name="learn"
          options={{
            headerShown: true,
            title: 'Learn',
            headerBackTitle: 'Back',
            ...baseHeader,
          }}
        />
        <Stack.Screen
          name="custom-foods"
          options={{
            headerShown: true,
            title: 'Custom foods',
            headerBackTitle: 'Back',
            ...baseHeader,
          }}
        />
        <Stack.Screen
          name="settings"
          options={{
            headerShown: true,
            title: 'Settings',
            headerBackTitle: 'Back',
            ...baseHeader,
          }}
        />
        <Stack.Screen
          name="growth-overview"
          options={{
            headerShown: true,
            title: 'Growing well',
            headerBackTitle: 'Home',
            ...baseHeader,
          }}
        />
        <Stack.Screen
          name="growth/[id]"
          options={{
            headerShown: true,
            title: 'Growth & History',
            headerBackTitle: 'Back',
            ...baseHeader,
          }}
        />
        <Stack.Screen
          name="food-history/[id]"
          options={{
            headerShown: true,
            title: 'Food history',
            headerBackTitle: 'Back',
            ...baseHeader,
          }}
        />
        <Stack.Screen
          name="meal-plan/[id]"
          options={{
            headerShown: true,
            title: 'Meals',
            headerBackTitle: 'Back',
            ...baseHeader,
          }}
        />
        <Stack.Screen
          name="build-meal/[id]"
          options={{
            headerShown: true,
            presentation: 'modal',
            title: 'Create a meal',
            ...baseHeader,
            headerLeft: () => (
              <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button">
                <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="scan-food/[id]"
          options={{
            headerShown: true,
            presentation: 'modal',
            title: 'Scan barcode',
            ...baseHeader,
            headerLeft: () => (
              <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button">
                <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="log-food/[id]"
          options={{
            headerShown: true,
            presentation: 'modal',
            title: 'Log Food',
            ...baseHeader,
            headerLeft: () => (
              <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button">
                <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '600' }}>Done</Text>
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="compare"
          options={{
            headerShown: true,
            title: 'Compare Profiles',
            headerBackTitle: 'Back',
            ...baseHeader,
          }}
        />
        <Stack.Screen
          name="planner/[id]"
          options={{
            headerShown: true,
            title: 'Weekly Planner',
            headerBackTitle: 'Back',
            ...baseHeader,
          }}
        />
        <Stack.Screen
          name="log-measurement/[id]"
          options={{
            headerShown: true,
            presentation: 'modal',
            title: 'Log Measurement',
            ...baseHeader,
            headerLeft: () => (
              <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button">
                <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name="shopping/[id]"
          options={{
            headerShown: true,
            title: 'Shopping List',
            headerBackTitle: 'Back',
            ...baseHeader,
          }}
        />
        </Stack>
      </PremiumGate>
      <Toast />
      <KeyboardDoneBar />
    </SubscriptionProvider>
  )
}

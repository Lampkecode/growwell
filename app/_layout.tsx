import { Stack, useRouter } from 'expo-router'
import { Pressable, Text, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { Ionicons } from '@expo/vector-icons'
import * as Notifications from 'expo-notifications'
import { colors } from '../lib/theme'
import { useAppFonts, FONT_FAMILY } from '../lib/fonts'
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

export default function RootLayout() {
  const router = useRouter()
  const [fontsLoaded] = useAppFonts()

  if (!fontsLoaded) return <BootSplash />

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
            title: 'Add Child',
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
          name="settings"
          options={{
            headerShown: true,
            title: 'Settings',
            headerBackTitle: 'Back',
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
          name="meal-plan/[id]"
          options={{
            headerShown: true,
            title: 'Sample Day',
            headerBackTitle: 'Back',
            ...baseHeader,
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

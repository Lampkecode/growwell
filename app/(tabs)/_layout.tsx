import { Tabs, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Pressable } from 'react-native'

export default function TabsLayout() {
  const router = useRouter()

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#F4FAF6' },
        headerTintColor: '#2D6A4F',
        headerTitleStyle: { fontWeight: '700' },
        tabBarActiveTintColor: '#2D6A4F',
        tabBarInactiveTintColor: '#A0B5AC',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#D4ECD9',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'My Children',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
          headerRight: () => (
            <Pressable
              onPress={() => router.push('/about')}
              hitSlop={12}
              style={{ marginRight: 16 }}
              accessibilityRole="button"
              accessibilityLabel="About and sources"
            >
              <Ionicons name="information-circle-outline" size={24} color="#2D6A4F" />
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen
        name="add-child"
        options={{
          title: 'Add Child',
          tabBarLabel: 'Add',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  )
}

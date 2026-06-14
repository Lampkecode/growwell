import { Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

export default function TabsLayout() {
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

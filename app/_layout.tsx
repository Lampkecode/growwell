import { Stack } from 'expo-router'

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="nutrition/[id]"
        options={{
          headerShown: true,
          title: 'Nutrition Guide',
          headerBackTitle: 'Home',
          headerStyle: { backgroundColor: '#F4FAF6' },
          headerTintColor: '#2D6A4F',
          headerTitleStyle: { fontWeight: '700' },
        }}
      />
      <Stack.Screen
        name="edit-child/[id]"
        options={{
          headerShown: true,
          title: 'Edit Profile',
          headerBackTitle: 'Back',
          headerStyle: { backgroundColor: '#F4FAF6' },
          headerTintColor: '#2D6A4F',
          headerTitleStyle: { fontWeight: '700' },
        }}
      />
      <Stack.Screen
        name="about"
        options={{
          headerShown: true,
          title: 'About & Sources',
          headerBackTitle: 'Back',
          headerStyle: { backgroundColor: '#F4FAF6' },
          headerTintColor: '#2D6A4F',
          headerTitleStyle: { fontWeight: '700' },
        }}
      />
    </Stack>
  )
}

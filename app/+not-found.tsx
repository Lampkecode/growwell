import { Link, Stack } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { colors } from '../lib/theme'

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View style={styles.container}>
        <Text style={styles.emoji} accessibilityElementsHidden importantForAccessibility="no">🍃</Text>
        <Text style={styles.title}>This page doesn't exist</Text>
        <Link href="/" style={styles.link} accessibilityRole="link" accessibilityLabel="Go to home">
          Go to home
        </Link>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    padding: 24,
  },
  emoji: { fontSize: 56, marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 18 },
  link: { fontSize: 16, fontWeight: '700', color: colors.primary },
})

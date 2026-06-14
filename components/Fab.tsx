import { Pressable, StyleSheet, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, fabShadow } from '../lib/theme'

interface Props {
  label: string
  onPress: () => void
}

export default function Fab({ label, onPress }: Props) {
  const insets = useSafeAreaInsets()

  return (
    <Pressable
      style={({ pressed }) => [
        styles.fab,
        { bottom: Math.max(24, insets.bottom + 12) },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={styles.plus}>＋</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 30,
    paddingLeft: 18,
    paddingRight: 22,
    height: 56,
    ...fabShadow,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  plus: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    marginRight: 8,
    marginTop: -2,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
})

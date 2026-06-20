import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, fabShadow, radius } from '../lib/theme'

type IconName = keyof typeof Ionicons.glyphMap

interface Props {
  label: string
  onPress: () => void
  icon?: IconName
  loading?: boolean
  disabled?: boolean
  style?: ViewStyle | ViewStyle[]
  accessibilityLabel?: string
}

// The app's one coral "hero" action, shaped identically everywhere so every
// primary CTA reads the same. Full-width by default; pass `style` to constrain.
export default function PrimaryButton({
  label,
  onPress,
  icon,
  loading,
  disabled,
  style,
  accessibilityLabel,
}: Props) {
  const off = disabled || loading
  return (
    <Pressable
      style={[styles.btn, off && styles.off, style]}
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={18} color="#FFFFFF" />}
          <Text style={styles.text}>{label}</Text>
        </>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: 16,
    paddingHorizontal: 20,
    minHeight: 52,
    ...fabShadow,
  },
  off: { opacity: 0.6 },
  text: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
})

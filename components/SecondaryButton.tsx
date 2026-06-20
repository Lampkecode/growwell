import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { colors, radius } from '../lib/theme'

type IconName = keyof typeof Ionicons.glyphMap

interface Props {
  label: string
  onPress: () => void
  icon?: IconName
  disabled?: boolean
  style?: ViewStyle | ViewStyle[]
  accessibilityLabel?: string
}

// The non-hero pill action: a surface fill with a primary-green outline + label,
// matched to PrimaryButton's height so rows of buttons line up.
export default function SecondaryButton({
  label,
  onPress,
  icon,
  disabled,
  style,
  accessibilityLabel,
}: Props) {
  return (
    <Pressable
      style={[styles.btn, disabled && styles.off, style]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
    >
      {icon && <Ionicons name={icon} size={18} color={colors.primary} />}
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 20,
    minHeight: 52,
  },
  off: { opacity: 0.6 },
  text: { color: colors.primary, fontSize: 16, fontWeight: '800' },
})

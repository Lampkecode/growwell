import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../lib/theme'

export interface ToggleOption<T extends string> {
  label: string
  value: T
}

interface Props<T extends string> {
  options: ToggleOption<T>[]
  selected: T[]
  onToggle: (value: T) => void
}

export default function ChipToggleGroup<T extends string>({
  options,
  selected,
  onToggle,
}: Props<T>) {
  return (
    <View style={styles.wrap}>
      {options.map((opt) => {
        const active = selected.includes(opt.value)
        return (
          <Pressable
            key={opt.value}
            style={[styles.chip, active && styles.chipActive]}
            onPress={() => onToggle(opt.value)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: active }}
            accessibilityLabel={opt.label}
          >
            <Text style={[styles.text, active && styles.textActive]}>
              {active ? '✓ ' : ''}
              {opt.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
  },
  textActive: {
    color: '#FFFFFF',
  },
})

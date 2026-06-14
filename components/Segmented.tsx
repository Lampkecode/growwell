import { Pressable, StyleSheet, Text, View } from 'react-native'

export interface SegmentedOption<T extends string> {
  label: string
  value: T
}

interface Props<T extends string> {
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
}

export default function Segmented<T extends string>({
  options,
  value,
  onChange,
}: Props<T>) {
  return (
    <View style={styles.row}>
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <Pressable
            key={opt.value}
            style={[styles.pill, active && styles.pillActive]}
            onPress={() => onChange(opt.value)}
          >
            <Text style={[styles.text, active && styles.textActive]}>
              {opt.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  pill: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D4ECD9',
    paddingVertical: 12,
    alignItems: 'center',
  },
  pillActive: {
    backgroundColor: '#2D6A4F',
    borderColor: '#2D6A4F',
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5A7368',
  },
  textActive: {
    color: '#FFFFFF',
  },
})

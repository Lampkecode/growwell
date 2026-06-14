import { StyleSheet, Text, View } from 'react-native'
import { colors } from '../lib/theme'

interface Props {
  label: string
}

export default function Chip({ label }: Props) {
  return (
    <View style={styles.chip}>
      <Text style={styles.text}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  chip: {
    backgroundColor: colors.primarySofter,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
})

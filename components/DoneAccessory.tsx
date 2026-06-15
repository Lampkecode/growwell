import {
  InputAccessoryView,
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { colors } from '../lib/theme'

// Shared id; set `inputAccessoryViewID={INPUT_ACCESSORY_ID}` on text inputs and
// render <DoneAccessory /> once on the screen to show a Done bar above the
// keyboard (iOS — numeric keyboards have no return key to dismiss them).
export const INPUT_ACCESSORY_ID = 'kidnutri-done'

export default function DoneAccessory() {
  if (Platform.OS !== 'ios') return null
  return (
    <InputAccessoryView nativeID={INPUT_ACCESSORY_ID}>
      <View style={styles.bar}>
        <Pressable
          onPress={() => Keyboard.dismiss()}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Done"
        >
          <Text style={styles.text}>Done</Text>
        </Pressable>
      </View>
    </InputAccessoryView>
  )
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    backgroundColor: colors.surfaceAlt,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  text: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
})

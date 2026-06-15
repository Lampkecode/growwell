import { useEffect, useState } from 'react'
import { Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../lib/theme'

// A single "Done" bar that floats just above the keyboard on EVERY screen and
// every input, so any keyboard can always be dismissed — including numeric pads
// that have no return key. Mounted once at the root.
//
// iOS: the keyboard overlays the app, so we position the bar at the keyboard's
// height (from keyboardWillShow). Android: the window resizes (adjustResize), so
// pinning to the bottom puts the bar right above the keyboard.
export default function KeyboardDoneBar() {
  const [visible, setVisible] = useState(false)
  const [bottom, setBottom] = useState(0)

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow'
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide'

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setBottom(Platform.OS === 'ios' ? e.endCoordinates?.height ?? 0 : 0)
      setVisible(true)
    })
    const hideSub = Keyboard.addListener(hideEvent, () => setVisible(false))

    return () => {
      showSub.remove()
      hideSub.remove()
    }
  }, [])

  if (!visible) return null

  return (
    <View style={[styles.bar, { bottom }]}>
      <Pressable
        onPress={() => Keyboard.dismiss()}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Done, close the keyboard"
        style={styles.btn}
      >
        <Text style={styles.text}>Done</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    backgroundColor: colors.surfaceAlt,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  btn: { paddingVertical: 6, paddingHorizontal: 12 },
  text: { color: colors.primary, fontSize: 16, fontWeight: '700' },
})

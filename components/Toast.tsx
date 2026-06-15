import { useEffect, useRef, useState } from 'react'
import { Animated, StyleSheet, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { subscribeToast } from '../lib/toast'
import { colors, shadow } from '../lib/theme'

// Single host for app-wide toasts. Listens on the toast bus, fades a bottom
// pill in for ~2s, then out. Mounted once in the root layout.
export default function Toast() {
  const [message, setMessage] = useState<string | null>(null)
  const opacity = useRef(new Animated.Value(0)).current
  const insets = useSafeAreaInsets()
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return subscribeToast((msg) => {
      if (hideTimer.current) clearTimeout(hideTimer.current)
      setMessage(msg)
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start()
      hideTimer.current = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 220, useNativeDriver: true }).start(
          ({ finished }) => {
            if (finished) setMessage(null)
          }
        )
      }, 2000)
    })
  }, [opacity])

  if (!message) return null

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.toast, { opacity, bottom: insets.bottom + 28 }]}
      accessibilityLiveRegion="polite"
    >
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 24,
    right: 24,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
    ...shadow,
  },
  text: { color: colors.text, fontSize: 14, fontWeight: '700' },
})

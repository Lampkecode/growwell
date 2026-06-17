import { useEffect, useRef, useState } from 'react'
import { Animated, Pressable, StyleSheet, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { subscribeToast, ToastAction } from '../lib/toast'
import { colors, shadow } from '../lib/theme'

// Single host for app-wide toasts. Listens on the toast bus, fades a bottom pill
// in, then out. A message with an action (e.g. "Undo") stays a little longer and
// renders a tappable button. Mounted once in the root layout.
export default function Toast() {
  const [message, setMessage] = useState<string | null>(null)
  const [action, setAction] = useState<ToastAction | null>(null)
  const opacity = useRef(new Animated.Value(0)).current
  const insets = useSafeAreaInsets()
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function dismiss() {
    if (hideTimer.current) clearTimeout(hideTimer.current)
    Animated.timing(opacity, { toValue: 0, duration: 220, useNativeDriver: true }).start(
      ({ finished }) => {
        if (finished) {
          setMessage(null)
          setAction(null)
        }
      }
    )
  }

  useEffect(() => {
    return subscribeToast((msg, act) => {
      if (hideTimer.current) clearTimeout(hideTimer.current)
      setMessage(msg)
      setAction(act ?? null)
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start()
      hideTimer.current = setTimeout(
        () => {
          Animated.timing(opacity, { toValue: 0, duration: 220, useNativeDriver: true }).start(
            ({ finished }) => {
              if (finished) {
                setMessage(null)
                setAction(null)
              }
            }
          )
        },
        act ? 4000 : 2000
      )
    })
  }, [opacity])

  if (!message) return null

  return (
    <Animated.View
      // box-none so the Undo button is tappable while taps elsewhere pass through.
      pointerEvents={action ? 'box-none' : 'none'}
      style={[styles.toast, action && styles.toastRow, { opacity, bottom: insets.bottom + 28 }]}
      accessibilityLiveRegion="polite"
    >
      <Text style={[styles.text, action && styles.textRow]}>{message}</Text>
      {action && (
        <Pressable
          onPress={() => {
            action.onPress()
            dismiss()
          }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={action.label}
        >
          <Text style={styles.action}>{action.label}</Text>
        </Pressable>
      )}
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
  toastRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
  text: { color: colors.text, fontSize: 14, fontWeight: '700' },
  textRow: { flex: 1, textAlign: 'left' },
  action: { color: colors.pop, fontSize: 14, fontWeight: '800' },
})

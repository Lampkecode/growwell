import { useEffect, useRef, useState } from 'react'
import { AccessibilityInfo, Animated, DimensionValue, StyleProp, ViewStyle } from 'react-native'
import { colors, radius } from '../lib/theme'

interface Props {
  width?: DimensionValue
  height?: number
  radius?: number
  style?: StyleProp<ViewStyle>
}

// A single shimmer block — surfaceAlt with a slow opacity pulse so loading reads
// as "content arriving", not a bare spinner. Honours reduce-motion (static).
export default function Skeleton({ width = '100%', height = 16, radius: r = radius.sm, style }: Props) {
  const pulse = useRef(new Animated.Value(0.5)).current
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    let active = true
    AccessibilityInfo.isReduceMotionEnabled().then((rm) => {
      if (!active) return
      setReduceMotion(rm)
      if (rm) return
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 750, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0.5, duration: 750, useNativeDriver: true }),
        ])
      ).start()
    })
    return () => {
      active = false
    }
  }, [pulse])

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: r, backgroundColor: colors.surfaceAlt, opacity: reduceMotion ? 0.7 : pulse },
        style,
      ]}
    />
  )
}

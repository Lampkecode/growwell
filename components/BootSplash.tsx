import { useEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet, Text, View } from 'react-native'
import Logo from './Logo'
import { colors } from '../lib/theme'

// Branded boot screen shown while the app initialises. A gentle fade/rise for
// the wordmark, a breathing 🥦, and three staggered coral dots for "loading".
export default function BootSplash() {
  const fade = useRef(new Animated.Value(0)).current
  const rise = useRef(new Animated.Value(10)).current
  const pulse = useRef(new Animated.Value(1)).current
  const dots = [useRef(new Animated.Value(0.3)).current, useRef(new Animated.Value(0.3)).current, useRef(new Animated.Value(0.3)).current]

  useEffect(() => {
    // Entrance.
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start()

    // Breathing logo.
    const breathe = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.06, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1.0, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    )
    breathe.start()

    // Staggered loading dots.
    const dotAnims = dots.map((v, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 160),
          Animated.timing(v, { toValue: 1, duration: 380, useNativeDriver: true }),
          Animated.timing(v, { toValue: 0.3, duration: 380, useNativeDriver: true }),
        ])
      )
    )
    dotAnims.forEach((a) => a.start())

    return () => {
      breathe.stop()
      dotAnims.forEach((a) => a.stop())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <View style={styles.container}>
      <Animated.View style={{ opacity: fade, transform: [{ translateY: rise }], alignItems: 'center' }}>
        <Animated.View style={[styles.logo, { transform: [{ scale: pulse }] }]}>
          <Logo size={96} />
        </Animated.View>
        <Text style={styles.wordmark}>GrowWell</Text>
        <Text style={styles.tagline}>Nutrition that grows with them</Text>
      </Animated.View>

      <View style={styles.dots}>
        {dots.map((v, i) => (
          <Animated.View key={i} style={[styles.dot, { opacity: v }]} />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  logo: { marginBottom: 8 },
  wordmark: { fontSize: 34, fontWeight: '800', color: colors.primary, letterSpacing: 0.3 },
  tagline: { fontSize: 14, color: colors.textMuted, marginTop: 6 },
  dots: { flexDirection: 'row', gap: 8, position: 'absolute', bottom: 72 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.pop },
})

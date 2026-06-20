import { StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import PrimaryButton from './PrimaryButton'
import { colors, radius, space } from '../lib/theme'

type IconName = keyof typeof Ionicons.glyphMap

interface Props {
  // Use an emoji OR an Ionicon for the disc.
  emoji?: string
  icon?: IconName
  title: string
  subtitle?: string
  cta?: { label: string; onPress: () => void; icon?: IconName }
}

// A consistent "nothing here yet" block: a soft disc, a title, one line of
// guidance, and an optional primary CTA — so blank screens all read the same.
export default function EmptyState({ emoji, icon, title, subtitle, cta }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.disc}>
        {emoji ? (
          <Text style={styles.emoji}>{emoji}</Text>
        ) : (
          <Ionicons name={icon ?? 'sparkles-outline'} size={28} color={colors.accent} />
        )}
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {cta ? (
        <PrimaryButton
          label={cta.label}
          icon={cta.icon}
          onPress={cta.onPress}
          style={styles.cta}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24 },
  disc: {
    width: 92,
    height: 92,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySofter,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.lg,
  },
  emoji: { fontSize: 34 },
  title: { fontSize: 18, fontWeight: '800', color: colors.text, textAlign: 'center' },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 6,
  },
  cta: { alignSelf: 'stretch', marginTop: space.xl },
})

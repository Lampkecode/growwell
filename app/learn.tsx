import { useState } from 'react'
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { ARTICLES, ARTICLE_TOPICS, ArticleTopic } from '../data/articles'
import { colors, radius, shadow, space } from '../lib/theme'

type IconName = keyof typeof Ionicons.glyphMap

// Each topic gets its own colour + glyph so the sections read as distinct
// "shelves" you can scan, the way a browse screen separates categories.
const TOPIC_STYLE: Record<ArticleTopic, { icon: IconName; tint: string; bg: string }> = {
  'Feeding by age': { icon: 'time-outline', tint: '#3FD89B', bg: '#16382A' },
  'Healthy eating': { icon: 'leaf-outline', tint: '#34D199', bg: '#123431' },
  'Picky eating & mealtimes': { icon: 'happy-outline', tint: '#F0C04C', bg: '#33280F' },
  'Food safety & allergies': { icon: 'shield-checkmark-outline', tint: '#FF8A6B', bg: '#3A201A' },
  'Growth & weight': { icon: 'trending-up-outline', tint: '#6FB3FF', bg: '#16294A' },
  'Adults & seniors': { icon: 'people-outline', tint: '#A98BFF', bg: '#241B45' },
}

// A short, recognisable tag for the publishing body, shown as a round "source
// avatar" so the authority behind each link is obvious at a glance.
function sourceTag(source: string): string {
  const known = ['NHS', 'CDC', 'AAP', 'WHO', 'NIH', 'USDA', 'HHS']
  const upper = source.toUpperCase()
  for (const k of known) {
    if (upper.includes(k)) return k
  }
  return source.split(/\s+/)[0].slice(0, 4).toUpperCase()
}

// Stable colour per source tag so the same body always wears the same chip.
const SOURCE_COLORS = ['#3FD89B', '#6FB3FF', '#FF8A6B', '#F0C04C', '#A98BFF', '#3FD6C6']
function sourceColor(tag: string): string {
  let hash = 0
  for (let i = 0; i < tag.length; i++) hash = (hash * 31 + tag.charCodeAt(i)) >>> 0
  return SOURCE_COLORS[hash % SOURCE_COLORS.length]
}

export default function LearnScreen() {
  const [selected, setSelected] = useState<ArticleTopic | 'all'>('all')
  const shownTopics = selected === 'all' ? ARTICLE_TOPICS : [selected]

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.intro}>
        Trusted reading on nutrition for every age — straight from public-health
        bodies and medical experts. Tap any item to open it.
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterScroll}
      >
        {(['all', ...ARTICLE_TOPICS] as const).map((t) => {
          const on = selected === t
          return (
            <Pressable
              key={t}
              style={[styles.filterChip, on && styles.filterChipOn]}
              onPress={() => setSelected(t)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t === 'all' ? 'All topics' : t}
            >
              <Text style={[styles.filterText, on && styles.filterTextOn]}>
                {t === 'all' ? 'All' : t}
              </Text>
            </Pressable>
          )
        })}
      </ScrollView>

      {shownTopics.map((topic) => {
        const items = ARTICLES.filter((a) => a.topic === topic)
        if (items.length === 0) return null
        const ts = TOPIC_STYLE[topic]
        return (
          <View key={topic} style={styles.section}>
            <View style={styles.sectionHead}>
              <View style={[styles.topicChip, { backgroundColor: ts.bg }]}>
                <Ionicons name={ts.icon} size={18} color={ts.tint} />
              </View>
              <Text style={styles.sectionTitle}>{topic}</Text>
              <Text style={styles.sectionCount}>{items.length}</Text>
            </View>

            <View style={styles.card}>
              {items.map((a, i) => {
                const tag = sourceTag(a.source)
                const c = sourceColor(tag)
                return (
                  <Pressable
                    key={a.url}
                    style={[styles.row, i === items.length - 1 && styles.rowLast]}
                    onPress={() => Linking.openURL(a.url)}
                    accessibilityRole="link"
                    accessibilityLabel={`${a.title}, ${a.source}. Opens in your browser.`}
                  >
                    <View style={[styles.sourceAvatar, { backgroundColor: c + '22' }]}>
                      <Text style={[styles.sourceAvatarText, { color: c }]}>{tag}</Text>
                    </View>
                    <View style={styles.rowText}>
                      <Text style={styles.rowTitle}>{a.title}</Text>
                      <Text style={styles.rowSource}>{a.source}</Text>
                    </View>
                    <Ionicons name="open-outline" size={18} color={colors.textMuted} />
                  </Pressable>
                )
              })}
            </View>
          </View>
        )
      })}

      <Text style={styles.disclaimer}>
        These links lead to external websites GrowWell doesn't control. They're
        general guidance — for specific needs, always speak with your paediatrician
        or doctor.
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  intro: { fontSize: 15, color: colors.textMuted, lineHeight: 22, marginBottom: 16 },
  filterScroll: { marginHorizontal: -20, marginBottom: 20 },
  filterRow: { paddingHorizontal: 20, gap: 8 },
  filterChip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  filterChipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { fontSize: 13, fontWeight: '700', color: colors.textMuted },
  filterTextOn: { color: '#FFFFFF' },
  section: { marginBottom: 22 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginBottom: space.md,
  },
  topicChip: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: { flex: 1, fontSize: 17, fontWeight: '800', color: colors.text },
  sectionCount: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textFaint,
    fontVariant: ['tabular-nums'],
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    paddingHorizontal: 16,
    ...shadow,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  sourceAvatar: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceAvatarText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.3 },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text, lineHeight: 20 },
  rowSource: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  disclaimer: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
    marginTop: 4,
  },
})

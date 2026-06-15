import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { ARTICLES, ARTICLE_TOPICS } from '../data/articles'
import { colors, shadow } from '../lib/theme'

export default function LearnScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.intro}>
        Trusted reading on children's nutrition, from public-health bodies and
        paediatric experts. Tap any item to open it.
      </Text>

      {ARTICLE_TOPICS.map((topic) => {
        const items = ARTICLES.filter((a) => a.topic === topic)
        if (items.length === 0) return null
        return (
          <View key={topic} style={styles.card}>
            <Text style={styles.cardTitle}>{topic}</Text>
            {items.map((a, i) => (
              <Pressable
                key={a.url}
                style={[styles.row, i === items.length - 1 && styles.rowLast]}
                onPress={() => Linking.openURL(a.url)}
                accessibilityRole="link"
                accessibilityLabel={`${a.title}, ${a.source}. Opens in your browser.`}
              >
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle}>{a.title}</Text>
                  <Text style={styles.rowSource}>{a.source}</Text>
                </View>
                <Ionicons name="open-outline" size={18} color={colors.primary} />
              </Pressable>
            ))}
          </View>
        )
      })}

      <Text style={styles.disclaimer}>
        These links lead to external websites GrowWell doesn't control. They're
        general guidance — for your child's specific needs, always speak with your
        paediatrician.
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  intro: { fontSize: 15, color: colors.textMuted, lineHeight: 22, marginBottom: 18 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    ...shadow,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0, paddingBottom: 2 },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text, lineHeight: 20 },
  rowSource: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  disclaimer: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
    marginTop: 8,
  },
})

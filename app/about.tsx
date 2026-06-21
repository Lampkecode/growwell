import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import Constants from 'expo-constants'
import Logo from '../components/Logo'
import Display from '../components/Display'
import { colors, radius, shadow } from '../lib/theme'

const APP_VERSION = Constants.expoConfig?.version ?? '1.0'

// GrowWell's privacy stance, as glanceable trust chips under the tagline.
const TRUST: { icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
  { icon: 'phone-portrait-outline', label: 'On-device' },
  { icon: 'person-outline', label: 'No account' },
  { icon: 'ban-outline', label: 'No ads' },
]

interface Source {
  name: string
  url: string
  tag: string
}

const SOURCES: Source[] = [
  {
    name: 'National Academies — Dietary Reference Intakes (DRI)',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK545442/',
    tag: 'DRI',
  },
  {
    name: 'NIH Office of Dietary Supplements',
    url: 'https://ods.od.nih.gov/HealthInformation/nutrientrecommendations.aspx',
    tag: 'NIH',
  },
  {
    name: 'Dietary Guidelines for Americans 2020–2025',
    url: 'https://www.dietaryguidelines.gov',
    tag: 'DGA',
  },
  {
    name: 'WHO Child Growth Standards (under 2)',
    url: 'https://www.cdc.gov/growthcharts/who-data-files.htm',
    tag: 'WHO',
  },
  {
    name: 'CDC Growth Charts (ages 2–20)',
    url: 'https://www.cdc.gov/growthcharts/',
    tag: 'CDC',
  },
  {
    name: 'USDA FoodData Central (food logging)',
    url: 'https://fdc.nal.usda.gov',
    tag: 'USDA',
  },
]

// Stable colour per source tag, so each body wears the same chip (mirrors Learn).
const SRC_COLORS = ['#3FD89B', '#6FB3FF', '#FF8A6B', '#F0C04C', '#A98BFF', '#3FD6C6']
function srcColor(tag: string): string {
  let hash = 0
  for (let i = 0; i < tag.length; i++) hash = (hash * 31 + tag.charCodeAt(i)) >>> 0
  return SRC_COLORS[hash % SRC_COLORS.length]
}

function Card({
  title,
  icon,
  children,
}: {
  title: string
  icon: keyof typeof Ionicons.glyphMap
  children: React.ReactNode
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <View style={styles.cardIcon}>
          <Ionicons name={icon} size={16} color={colors.accent} />
        </View>
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
      {children}
    </View>
  )
}

export default function AboutScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroRow}>
        <Logo size={44} />
        <Display variant="l" weight="bold" color={colors.text}>
          GrowWell
        </Display>
      </View>
      <Text style={styles.tagline}>
        Trustworthy daily nutrition targets and growth tracking for your whole
        family — children and adults — based on official public-health guidance.
      </Text>
      <View style={styles.trustRow}>
        {TRUST.map((t) => (
          <View key={t.label} style={styles.trustChip}>
            <Ionicons name={t.icon} size={13} color={colors.accent} />
            <Text style={styles.trustChipText}>{t.label}</Text>
          </View>
        ))}
      </View>

      <Card title="How targets are calculated" icon="calculator-outline">
        <Text style={styles.body}>
          • <Text style={styles.b}>Calories</Text> use the Dietary Guidelines
          Estimated Energy Requirements by age, sex, and activity level. Infants
          and toddlers under 3 use the IOM energy equation based on weight.
          {'\n\n'}• <Text style={styles.b}>Protein</Text> is scaled to your
          child’s weight (grams per kilogram) for a more individual estimate.
          {'\n\n'}• <Text style={styles.b}>Vitamins, minerals, and fiber</Text>{' '}
          come from the Dietary Reference Intakes, split by sex where the
          guidance differs.
          {'\n\n'}• <Text style={styles.b}>Daily limits</Text> (saturated fat,
          added sugars, sodium) follow the Dietary Guidelines and the 2019
          sodium reference values.
        </Text>
      </Card>

      <Card title="Sources" icon="library-outline">
        {SOURCES.map((s, i) => {
          const c = srcColor(s.tag)
          return (
            <Pressable
              key={s.url}
              style={[styles.srcRow, i === SOURCES.length - 1 && styles.srcRowLast]}
              onPress={() => Linking.openURL(s.url)}
              accessibilityRole="link"
              accessibilityLabel={`${s.name}. Opens in your browser.`}
            >
              <View style={[styles.srcAvatar, { backgroundColor: c + '22' }]}>
                <Text style={[styles.srcAvatarText, { color: c }]}>{s.tag}</Text>
              </View>
              <Text style={styles.srcName}>{s.name}</Text>
              <Ionicons name="open-outline" size={18} color={colors.textMuted} />
            </Pressable>
          )
        })}
      </Card>

      <Card title="Supplements" icon="medkit-outline">
        <Text style={styles.body}>
          Many infants and children are advised to take a daily{' '}
          <Text style={styles.b}>vitamin D</Text> supplement — especially if
          breastfed or with limited sun exposure. Don't give other supplements
          (such as iron) without medical advice, as too much can be harmful.
          Always confirm doses with your paediatrician.
        </Text>
      </Card>

      <Card title="FAQ" icon="help-circle-outline">
        {[
          {
            q: 'Is this medical advice?',
            a: 'No. GrowWell gives general estimates from public-health guidance. For medical concerns, allergies, or a tailored plan, speak with your paediatrician or doctor.',
          },
          {
            q: 'Where does my data live?',
            a: 'Only on this device. There are no accounts and nothing is uploaded — back up to a file to move it or keep it safe.',
          },
          {
            q: 'Does it work offline?',
            a: 'Yes. Everything except opening external Learn links works without a connection.',
          },
          {
            q: 'Can I track adults too?',
            a: 'Yes — add a profile of any age. Targets and growth references adjust for children, teens, adults, and seniors.',
          },
        ].map((f, i, arr) => (
          <View key={f.q} style={i < arr.length - 1 ? styles.faqItem : undefined}>
            <Text style={styles.faqQ}>{f.q}</Text>
            <Text style={styles.body}>{f.a}</Text>
          </View>
        ))}
      </Card>

      <Card title="Important" icon="shield-checkmark-outline">
        <Text style={styles.body}>
          These figures are population estimates for general guidance. Every
          child is different — for medical concerns, allergies, growth worries,
          or a tailored plan, always speak with your paediatrician or a
          registered dietitian.
        </Text>
      </Card>

      <Text style={styles.version}>GrowWell • v{APP_VERSION}</Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  tagline: { fontSize: 15, color: colors.textMuted, lineHeight: 22, marginBottom: 14 },
  trustRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  trustChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primarySofter,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  trustChipText: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 14,
    ...shadow,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  cardIcon: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  body: { fontSize: 15, color: colors.text, lineHeight: 22 },
  b: { fontWeight: '700', color: colors.primary },
  faqItem: { marginBottom: 14, borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 14 },
  faqQ: { fontSize: 15, fontWeight: '800', color: colors.text, marginBottom: 4 },
  srcRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  srcRowLast: { borderBottomWidth: 0 },
  srcAvatar: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  srcAvatarText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.3 },
  srcName: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.text, lineHeight: 19 },
  version: {
    textAlign: 'center',
    color: colors.textFaint,
    fontSize: 13,
    marginTop: 8,
  },
})

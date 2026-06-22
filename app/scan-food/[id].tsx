import { useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { fetchProductByBarcode, ScannedFood } from '../../lib/openFoodFacts'
import { addCustomFood } from '../../lib/customFoods'
import { addIntakeEntry } from '../../lib/intake'
import { getChildById } from '../../lib/storage'
import { Allergen } from '../../types'
import { ALLERGEN_OPTIONS } from '../../data/allergens'
import { showToast } from '../../lib/toast'
import DoneAccessory, { INPUT_ACCESSORY_ID } from '../../components/DoneAccessory'
import { colors, fabShadow, radius } from '../../lib/theme'

type Phase = 'scanning' | 'loading' | 'found' | 'notfound'

const FRAME_W = 260
const FRAME_H = 160

export default function ScanFoodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [permission, requestPermission] = useCameraPermissions()

  const [phase, setPhase] = useState<Phase>('scanning')
  const [product, setProduct] = useState<ScannedFood | null>(null)
  const [name, setName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [servings, setServings] = useState(1)
  const [childAllergens, setChildAllergens] = useState<Allergen[]>([])
  const [childName, setChildName] = useState('')
  const [manual, setManual] = useState(false) // not-found → enter it by hand
  const handled = useRef(false)

  // Load the profile's allergens so a scanned product can be flagged.
  useEffect(() => {
    getChildById(id).then((c) => {
      if (!c) return
      setChildAllergens(c.allergens ?? [])
      setChildName(c.name)
    })
  }, [id])

  // Looping scan line inside the frame (skipped when reduced motion is on).
  const scanY = useRef(new Animated.Value(0)).current
  useEffect(() => {
    let active = true
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (!active || reduce) return
      Animated.loop(
        Animated.sequence([
          Animated.timing(scanY, { toValue: FRAME_H - 4, duration: 1600, useNativeDriver: true }),
          Animated.timing(scanY, { toValue: 0, duration: 1600, useNativeDriver: true }),
        ])
      ).start()
    })
    return () => {
      active = false
    }
  }, [scanY])

  function resetToScanning() {
    handled.current = false
    setProduct(null)
    setManual(false)
    setPhase('scanning')
  }

  // A barcode miss shouldn't dead-end: open the same confirm form as a blank
  // manual entry so the parent can type the food in and log it.
  function startManual() {
    setProduct({
      name: '',
      serving: '1 serving',
      calories: 0,
      protein: 0,
      fat: 0,
      saturatedFat: 0,
      carbs: 0,
      sugar: 0,
      fiber: 0,
      sodium: 0,
      allergens: [],
    })
    setName('')
    setCalories('')
    setProtein('')
    setServings(1)
    setManual(true)
    setPhase('found')
  }

  async function onBarcode({ data }: { data: string }) {
    if (handled.current) return
    handled.current = true
    setPhase('loading')
    const found = await fetchProductByBarcode(data)
    if (found) {
      setProduct(found)
      setName(found.name)
      setCalories(String(found.calories))
      setProtein(String(found.protein))
      setPhase('found')
    } else {
      setPhase('notfound')
    }
  }

  async function logIt() {
    if (!product) return
    const cal = parseFloat(calories)
    if (!name.trim() || isNaN(cal) || cal <= 0) {
      showToast('Enter a name and calories.')
      return
    }
    const p = parseFloat(protein)
    const food = await addCustomFood({
      name: name.trim(),
      serving: product.serving,
      calories: cal,
      protein: isNaN(p) ? 0 : p,
      fat: product.fat,
      saturatedFat: product.saturatedFat,
      carbs: product.carbs,
      sugar: product.sugar,
      fiber: product.fiber,
      sodium: product.sodium,
    })
    await addIntakeEntry(id, food.id, servings)
    showToast(`Added ${food.name}`)
    router.back()
  }

  // --- Permission gates ---
  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }
  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <View style={styles.stateIcon}>
          <Ionicons name="camera-outline" size={32} color={colors.accent} />
        </View>
        <Text style={styles.permTitle}>Camera access needed</Text>
        <Text style={styles.permBody}>
          GrowWell uses the camera only to read a food's barcode — nothing is recorded.
        </Text>
        <Pressable
          style={[styles.ctaPill, styles.ctaWide]}
          onPress={requestPermission}
          accessibilityRole="button"
        >
          <Text style={styles.ctaPillText}>Allow camera</Text>
        </Pressable>
      </View>
    )
  }

  // --- Confirm a found product ---
  if (phase === 'found' && product) {
    const allergenLabel = (a: Allergen) =>
      ALLERGEN_OPTIONS.find((o) => o.value === a)?.label ?? a
    const conflicts = product.allergens.filter((a) => childAllergens.includes(a))
    const nutri = [
      product.fat > 0 ? `Fat ${product.fat}g` : null,
      product.saturatedFat > 0 ? `Sat fat ${product.saturatedFat}g` : null,
      product.carbs > 0 ? `Carbs ${product.carbs}g` : null,
      product.sugar > 0 ? `Sugar ${product.sugar}g` : null,
      product.fiber > 0 ? `Fibre ${product.fiber}g` : null,
      product.sodium > 0 ? `Sodium ${product.sodium}mg` : null,
    ].filter((x): x is string => x != null)
    return (
      <KeyboardAvoidingView
        style={styles.sheet}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.sheetContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.foundHead}>
            <View style={styles.foundIcon}>
              <Ionicons name={manual ? 'create-outline' : 'checkmark-circle'} size={20} color={colors.accent} />
            </View>
            <Text style={styles.sheetTitle}>{manual ? 'Add it by hand' : 'Found it'}</Text>
          </View>

          {conflicts.length > 0 && (
            <View style={styles.allergyBanner} accessibilityRole="alert">
              <Ionicons name="warning" size={18} color={colors.danger} />
              <Text style={styles.allergyText}>
                Contains {conflicts.map(allergenLabel).join(', ')} —{' '}
                {childName || 'this profile'} is marked allergic to this.
              </Text>
            </View>
          )}

          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Name"
            placeholderTextColor={colors.placeholder}
            inputAccessoryViewID={INPUT_ACCESSORY_ID}
          />
          <Text style={styles.servingNote}>Per {product.serving}</Text>
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.inputHalf]}
              value={calories}
              onChangeText={setCalories}
              placeholder="Calories"
              placeholderTextColor={colors.placeholder}
              keyboardType="number-pad"
              inputAccessoryViewID={INPUT_ACCESSORY_ID}
            />
            <TextInput
              style={[styles.input, styles.inputHalf]}
              value={protein}
              onChangeText={setProtein}
              placeholder="Protein g"
              placeholderTextColor={colors.placeholder}
              keyboardType="decimal-pad"
              inputAccessoryViewID={INPUT_ACCESSORY_ID}
            />
          </View>

          {nutri.length > 0 && (
            <View style={styles.nutriRow}>
              {nutri.map((n) => (
                <View key={n} style={styles.nutriChip}>
                  <Text style={styles.nutriChipText}>{n}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.servRow}>
            <Text style={styles.servLabel}>Servings</Text>
            <View style={styles.stepper}>
              <Pressable
                style={styles.stepBtn}
                onPress={() => setServings((s) => Math.max(0.5, Math.round((s - 0.5) * 2) / 2))}
                accessibilityRole="button"
                accessibilityLabel="Fewer servings"
              >
                <Text style={styles.stepText}>−</Text>
              </Pressable>
              <Text style={styles.servVal}>{servings}</Text>
              <Pressable
                style={styles.stepBtn}
                onPress={() => setServings((s) => Math.round((s + 0.5) * 2) / 2)}
                accessibilityRole="button"
                accessibilityLabel="More servings"
              >
                <Text style={styles.stepText}>＋</Text>
              </Pressable>
            </View>
          </View>

          <Pressable style={styles.ctaPill} onPress={logIt} accessibilityRole="button">
            <Text style={styles.ctaPillText}>Log it</Text>
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={resetToScanning} accessibilityRole="button">
            <Text style={styles.secondaryBtnText}>Scan again</Text>
          </Pressable>
        </ScrollView>
        <DoneAccessory />
      </KeyboardAvoidingView>
    )
  }

  // --- Not found / offline ---
  if (phase === 'notfound') {
    return (
      <View style={styles.centered}>
        <View style={styles.stateIcon}>
          <Ionicons name="help-circle-outline" size={32} color={colors.warn} />
        </View>
        <Text style={styles.permTitle}>Couldn't find that barcode</Text>
        <Text style={styles.permBody}>
          It might not be in the database, or you're offline. You can add it by hand from the
          food log instead.
        </Text>
        <Pressable
          style={[styles.ctaPill, styles.ctaWide]}
          onPress={resetToScanning}
          accessibilityRole="button"
        >
          <Text style={styles.ctaPillText}>Scan again</Text>
        </Pressable>
        <Pressable style={styles.secondaryBtn} onPress={startManual} accessibilityRole="button">
          <Text style={styles.secondaryBtnText}>Add it by hand</Text>
        </Pressable>
      </View>
    )
  }

  // --- Scanning / looking up ---
  return (
    <View style={styles.cameraWrap}>
      {phase === 'scanning' && (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
          onBarcodeScanned={onBarcode}
        />
      )}
      <View style={styles.overlay} pointerEvents="none">
        <View style={styles.frame}>
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
          {phase === 'scanning' && (
            <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanY }] }]} />
          )}
        </View>
        {phase === 'loading' ? (
          <View style={styles.loadingPill}>
            <ActivityIndicator color="#FFFFFF" />
            <Text style={styles.loadingText}>Looking it up…</Text>
          </View>
        ) : (
          <Text style={styles.hint}>Point the camera at a barcode</Text>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  stateIcon: {
    width: 92,
    height: 92,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySofter,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaWide: { alignSelf: 'stretch', paddingHorizontal: 24 },
  permTitle: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 16 },
  permBody: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: 8,
  },
  cameraWrap: { flex: 1, backgroundColor: '#000000' },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  frame: {
    width: FRAME_W,
    height: FRAME_H,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  corner: { position: 'absolute', width: 28, height: 28, borderColor: colors.pop },
  cornerTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 14 },
  cornerTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 14 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 14 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 14 },
  scanLine: {
    position: 'absolute',
    left: 10,
    right: 10,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.pop,
    shadowColor: colors.pop,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  hint: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 24,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowRadius: 4,
  },
  loadingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 24,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  loadingText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  sheet: { flex: 1, backgroundColor: colors.bg },
  sheetContent: { padding: 24, paddingBottom: 40 },
  foundHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  foundIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
  allergyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.dangerSoft,
    borderRadius: 12,
    padding: 12,
    marginBottom: 4,
  },
  allergyText: { flex: 1, color: colors.danger, fontSize: 14, fontWeight: '700', lineHeight: 19 },
  nutriRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  nutriChip: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  nutriChipText: { fontSize: 12, fontWeight: '700', color: colors.textMuted },
  servRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  servLabel: { fontSize: 15, fontWeight: '700', color: colors.text },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    paddingHorizontal: 6,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontSize: 20, fontWeight: '700', color: colors.primary },
  servVal: { fontSize: 16, fontWeight: '800', color: colors.text, minWidth: 24, textAlign: 'center' },
  ctaPill: {
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
    ...fabShadow,
  },
  ctaPillText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  servingNote: { fontSize: 13, color: colors.textMuted, marginTop: 8, marginBottom: 2 },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    marginTop: 10,
  },
  row: { flexDirection: 'row', gap: 10 },
  inputHalf: { flex: 1 },
  secondaryBtn: { alignItems: 'center', paddingVertical: 14, marginTop: 6 },
  secondaryBtnText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
})

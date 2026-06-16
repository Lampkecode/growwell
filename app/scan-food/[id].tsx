import { useRef, useState } from 'react'
import {
  ActivityIndicator,
  Pressable,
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
import { showToast } from '../../lib/toast'
import { colors } from '../../lib/theme'

type Phase = 'scanning' | 'loading' | 'found' | 'notfound'

export default function ScanFoodScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [permission, requestPermission] = useCameraPermissions()

  const [phase, setPhase] = useState<Phase>('scanning')
  const [product, setProduct] = useState<ScannedFood | null>(null)
  const [name, setName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const handled = useRef(false)

  function resetToScanning() {
    handled.current = false
    setProduct(null)
    setPhase('scanning')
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
      carbs: product.carbs,
      fiber: product.fiber,
      sodium: product.sodium,
    })
    await addIntakeEntry(id, food.id, 1)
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
        <Ionicons name="camera-outline" size={48} color={colors.textMuted} />
        <Text style={styles.permTitle}>Camera access needed</Text>
        <Text style={styles.permBody}>
          GrowWell uses the camera only to read a food's barcode — nothing is recorded.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={requestPermission} accessibilityRole="button">
          <Text style={styles.primaryBtnText}>Allow camera</Text>
        </Pressable>
      </View>
    )
  }

  // --- Confirm a found product ---
  if (phase === 'found' && product) {
    return (
      <View style={styles.sheet}>
        <Text style={styles.sheetTitle}>Found it</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Name"
          placeholderTextColor={colors.placeholder}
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
          />
          <TextInput
            style={[styles.input, styles.inputHalf]}
            value={protein}
            onChangeText={setProtein}
            placeholder="Protein g"
            placeholderTextColor={colors.placeholder}
            keyboardType="decimal-pad"
          />
        </View>
        <Pressable style={styles.primaryBtn} onPress={logIt} accessibilityRole="button">
          <Text style={styles.primaryBtnText}>Log it</Text>
        </Pressable>
        <Pressable style={styles.secondaryBtn} onPress={resetToScanning} accessibilityRole="button">
          <Text style={styles.secondaryBtnText}>Scan again</Text>
        </Pressable>
      </View>
    )
  }

  // --- Not found / offline ---
  if (phase === 'notfound') {
    return (
      <View style={styles.centered}>
        <Ionicons name="help-circle-outline" size={48} color={colors.textMuted} />
        <Text style={styles.permTitle}>Couldn't find that barcode</Text>
        <Text style={styles.permBody}>
          It might not be in the database, or you're offline. You can add it by hand from the
          food log instead.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={resetToScanning} accessibilityRole="button">
          <Text style={styles.primaryBtnText}>Scan again</Text>
        </Pressable>
        <Pressable style={styles.secondaryBtn} onPress={() => router.back()} accessibilityRole="button">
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
        <View style={styles.frame} />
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
    width: 260,
    height: 160,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.9)',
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
  sheet: { flex: 1, backgroundColor: colors.bg, padding: 24 },
  sheetTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 12 },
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
  primaryBtn: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { alignItems: 'center', paddingVertical: 14, marginTop: 6 },
  secondaryBtnText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
})

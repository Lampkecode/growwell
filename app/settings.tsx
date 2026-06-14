import { useCallback, useState } from 'react'
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useFocusEffect, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import Segmented from '../components/Segmented'
import {
  getSettings,
  updateSettings,
  WeightUnit,
  HeightUnit,
  SortBy,
} from '../lib/settings'
import { clearAllChildren } from '../lib/storage'
import { exportData, importData } from '../lib/backup'
import { colors, shadow } from '../lib/theme'

export default function SettingsScreen() {
  const router = useRouter()
  const [unit, setUnit] = useState<WeightUnit>('kg')
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm')
  const [sortBy, setSortBy] = useState<SortBy>('recent')

  useFocusEffect(
    useCallback(() => {
      getSettings().then((s) => {
        setUnit(s.weightUnit)
        setHeightUnit(s.heightUnit)
        setSortBy(s.sortBy)
      })
    }, [])
  )

  async function changeUnit(next: WeightUnit) {
    setUnit(next)
    await updateSettings({ weightUnit: next })
  }

  async function changeHeightUnit(next: HeightUnit) {
    setHeightUnit(next)
    await updateSettings({ heightUnit: next })
  }

  async function changeSort(next: SortBy) {
    setSortBy(next)
    await updateSettings({ sortBy: next })
  }

  async function handleBackup() {
    try {
      await exportData()
    } catch {
      Alert.alert('Backup failed', 'Sorry, the backup could not be created.')
    }
  }

  function handleRestore() {
    Alert.alert(
      'Restore from file',
      'This replaces all current profiles with the contents of the backup file. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Choose file',
          onPress: async () => {
            try {
              const count = await importData()
              if (count >= 0) {
                Alert.alert('Restored', `${count} profile${count === 1 ? '' : 's'} restored.`)
                router.replace('/')
              }
            } catch {
              Alert.alert('Restore failed', "That file isn't a valid KidNutri backup.")
            }
          },
        },
      ]
    )
  }

  function confirmClear() {
    Alert.alert(
      'Remove all profiles',
      'This permanently deletes every child profile on this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete all',
          style: 'destructive',
          onPress: async () => {
            await clearAllChildren()
            router.replace('/')
          },
        },
      ]
    )
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Default weight unit</Text>
        <Text style={styles.cardHint}>Used as the starting unit when adding a child.</Text>
        <Segmented<WeightUnit>
          value={unit}
          onChange={changeUnit}
          options={[
            { label: 'Pounds (lbs)', value: 'lbs' },
            { label: 'Kilograms (kg)', value: 'kg' },
          ]}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Default height unit</Text>
        <Text style={styles.cardHint}>Used as the starting unit when adding a child.</Text>
        <Segmented<HeightUnit>
          value={heightUnit}
          onChange={changeHeightUnit}
          options={[
            { label: 'Inches (in)', value: 'in' },
            { label: 'Centimetres (cm)', value: 'cm' },
          ]}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sort profiles by</Text>
        <Text style={styles.cardHint}>Order children on the home screen.</Text>
        <Segmented<SortBy>
          value={sortBy}
          onChange={changeSort}
          options={[
            { label: 'Recent', value: 'recent' },
            { label: 'Name', value: 'name' },
            { label: 'Age', value: 'age' },
          ]}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Data</Text>
        <Text style={styles.cardHint}>Save a backup file or restore from one.</Text>
        <Pressable style={styles.dataRow} onPress={handleBackup}>
          <Ionicons name="cloud-upload-outline" size={20} color={colors.primary} />
          <Text style={styles.dataText}>Back up data</Text>
        </Pressable>
        <Pressable style={[styles.dataRow, styles.dataRowLast]} onPress={handleRestore}>
          <Ionicons name="cloud-download-outline" size={20} color={colors.primary} />
          <Text style={styles.dataText}>Restore from file</Text>
        </Pressable>
      </View>

      <Pressable style={styles.linkRow} onPress={() => router.push('/about')}>
        <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
        <Text style={styles.linkText}>About & data sources</Text>
        <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
      </Pressable>

      <Pressable style={styles.dangerRow} onPress={confirmClear}>
        <Ionicons name="trash-outline" size={20} color={colors.danger} />
        <Text style={styles.dangerText}>Remove all profiles</Text>
      </Pressable>

      <Text style={styles.version}>KidNutri • v1.0</Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 48 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 4 },
  cardHint: { fontSize: 13, color: colors.textMuted, marginBottom: 14 },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  linkText: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F2',
  },
  dataRowLast: { borderBottomWidth: 0, paddingBottom: 2 },
  dataText: { fontSize: 15, fontWeight: '600', color: colors.text },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.dangerSoft,
    borderRadius: 16,
    padding: 18,
  },
  dangerText: { fontSize: 15, fontWeight: '700', color: colors.danger },
  version: { textAlign: 'center', color: colors.textFaint, fontSize: 13, marginTop: 24 },
})

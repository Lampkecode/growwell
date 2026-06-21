import { useCallback, useState } from 'react'
import type { Measurement } from '../../types'
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { getChildById, removeMeasurement, addMeasurement } from '../../lib/storage'
import { getGoal, setGoal as saveGoal, clearGoal, goalProjection, WeightGoal } from '../../lib/goals'
import { showToast } from '../../lib/toast'
import { Child } from '../../types'
import { bmi, formatWeight, lbsToKg, dateToString, timeAgo, MIN_WEIGHT_KG, MAX_WEIGHT_KG } from '../../lib/utils'
import { ageInMonths } from '../../lib/nutrition'
import {
  bmiForAgePercentile,
  classifyBmiPercentile,
  classifyAdultBmi,
  ordinal,
  suggestedHealthyWeight,
} from '../../lib/growthStandards'
import { getSettings, WeightUnit, HeightUnit } from '../../lib/settings'
import GrowthLineChart from '../../components/GrowthLineChart'
import PrimaryButton from '../../components/PrimaryButton'
import EmptyState from '../../components/EmptyState'
import ScreenHero from '../../components/ScreenHero'
import ChildNavBar from '../../components/ChildNavBar'
import Segmented from '../../components/Segmented'
import { buildGrowthSeries, metricUnitLabel, GrowthMetric } from '../../lib/growthSeries'
import { buildReferenceBands } from '../../lib/growthReference'
import { describeGrowthTrend, describeValueTrend } from '../../lib/growthInterpretation'
import { colors, fabShadow, radius, shadow, chartPalette } from '../../lib/theme'

// Distinct line colour per metric (verdant / blue / violet from the chart set).
const METRIC_COLOR: Record<GrowthMetric, string> = {
  weight: chartPalette[0],
  height: chartPalette[2],
  bmi: chartPalette[4],
  headCirc: chartPalette[5],
}

function longDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function shortDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// Signed weight change from the previous reading, in the parent's unit.
function deltaWeight(curKg: number, prevKg: number, unit: WeightUnit): { up: boolean; text: string } {
  const factor = unit === 'lbs' ? 2.2046226 : 1
  const d = Math.round((curKg - prevKg) * factor * 10) / 10
  const up = d >= 0
  return { up, text: `${up ? '+' : '−'}${Math.abs(d)} ${unit === 'lbs' ? 'lb' : 'kg'}` }
}

export default function GrowthScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [child, setChild] = useState<Child | null>(null)
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm')
  const [metric, setMetric] = useState<GrowthMetric>('weight')
  const [loading, setLoading] = useState(true)
  const [goal, setGoalState] = useState<WeightGoal | null>(null)
  const [editingGoal, setEditingGoal] = useState(false)
  const [goalInput, setGoalInput] = useState('')
  const [goalDateOn, setGoalDateOn] = useState(false)
  const [goalDate, setGoalDate] = useState(new Date())
  const [showGoalPicker, setShowGoalPicker] = useState(false)
  const [goalError, setGoalError] = useState<string | null>(null)

  const load = useCallback(() => {
    getSettings().then((s) => {
      setWeightUnit(s.weightUnit)
      setHeightUnit(s.heightUnit)
    })
    getGoal(id).then(setGoalState)
    return getChildById(id).then((c) => {
      setChild(c)
      setLoading(false)
    })
  }, [id])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load])
  )

  function onDeleteMeasurement(m: Measurement) {
    if (!child) return
    const index = child.measurements.indexOf(m)
    Alert.alert('Remove measurement', 'Delete this recorded measurement?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await removeMeasurement(id, index)
          await load()
          showToast('Measurement removed', {
            label: 'Undo',
            onPress: async () => {
              await addMeasurement(id, m)
              await load()
            },
          })
        },
      },
    ])
  }

  function openGoalForm() {
    const factor = weightUnit === 'lbs' ? 2.2046226 : 1
    setGoalInput(goal ? String(Math.round(goal.targetWeightKg * factor * 10) / 10) : '')
    if (goal?.targetDate) {
      setGoalDateOn(true)
      setGoalDate(new Date(`${goal.targetDate}T00:00:00`))
    } else {
      setGoalDateOn(false)
    }
    setGoalError(null)
    setEditingGoal(true)
  }

  async function handleSaveGoal() {
    if (!child) return
    setGoalError(null)
    const raw = parseFloat(goalInput)
    if (isNaN(raw) || raw <= 0) {
      setGoalError('Enter a target weight.')
      return
    }
    const kg = weightUnit === 'lbs' ? lbsToKg(raw) : raw
    if (kg < MIN_WEIGHT_KG || kg > MAX_WEIGHT_KG) {
      setGoalError(`Target should be between ${MIN_WEIGHT_KG}–${MAX_WEIGHT_KG} kg.`)
      return
    }
    await saveGoal(id, {
      targetWeightKg: kg,
      startWeightKg: goal?.startWeightKg ?? child.weight_kg,
      targetDate: goalDateOn ? dateToString(goalDate) : undefined,
      createdAt: goal?.createdAt ?? new Date().toISOString(),
    })
    setEditingGoal(false)
    setGoalState(await getGoal(id))
    showToast('Goal saved')
  }

  async function handleRemoveGoal() {
    await clearGoal(id)
    setGoalState(null)
    setEditingGoal(false)
    showToast('Goal removed')
  }

  function onGoalDateChange(_e: DateTimePickerEvent, selected?: Date) {
    if (Platform.OS === 'android') setShowGoalPicker(false)
    if (selected) setGoalDate(selected)
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  if (!child) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>Profile not found.</Text>
      </View>
    )
  }

  const history = [...child.measurements].sort((a, b) => b.date.localeCompare(a.date))

  const series = buildGrowthSeries(child.measurements, metric, weightUnit, heightUnit)
  const bands = buildReferenceBands(
    metric,
    child.sex,
    child.birth_date,
    series.map((p) => p.date),
    weightUnit,
    heightUnit
  )
  const unitLabel = metricUnitLabel(metric, weightUnit, heightUnit)
  const metricTitle =
    metric === 'weight'
      ? 'Weight over time'
      : metric === 'height'
        ? 'Height over time'
        : metric === 'headCirc'
          ? 'Head size over time'
          : 'BMI over time'
  // Head circumference is an infant metric (WHO 0–24mo). Offer the tab for young
  // children, or whenever a head reading has been recorded.
  const showHead =
    ageInMonths(child.birth_date) < 36 || child.measurements.some((m) => m.head_cm != null)
  const gain =
    series.length > 1 ? Math.round((series[series.length - 1].value - series[0].value) * 10) / 10 : 0
  // Percentile trend for youth; a plain value trend for adults (20+), where the
  // age charts no longer apply.
  const trendNote =
    describeGrowthTrend(metric, child.sex, child.birth_date, child.measurements) ??
    (ageInMonths(child.birth_date) > 240 ? describeValueTrend(metric, series, unitLabel) : null)

  const months = ageInMonths(child.birth_date)
  const suggestion = suggestedHealthyWeight(months, child.sex)
  const wFactor = weightUnit === 'lbs' ? 2.2046226 : 1
  const wUnit = weightUnit === 'lbs' ? 'lbs' : 'kg'
  const toDisp = (kg: number) => Math.round(kg * wFactor * 10) / 10

  // The chart (or its empty state) — rendered above the weight goal.
  const growthSection = child.measurements.length > 1 ? (
        <View style={styles.card}>
          <Segmented<GrowthMetric>
            value={metric}
            onChange={setMetric}
            options={[
              { label: 'Weight', value: 'weight' as GrowthMetric },
              { label: 'Height', value: 'height' as GrowthMetric },
              { label: 'BMI', value: 'bmi' as GrowthMetric },
              ...(showHead ? [{ label: 'Head', value: 'headCirc' as GrowthMetric }] : []),
            ]}
          />
          <View style={styles.chartHead}>
            <Text style={styles.metricEyebrow}>{metricTitle}</Text>
            {series.length > 0 &&
              (() => {
                const firstP = series[0]
                const lastP = series[series.length - 1]
                const lastV = Math.round(lastP.value * 10) / 10
                const delta = Math.round((lastP.value - firstP.value) * 10) / 10
                const up = delta >= 0
                return (
                  <View style={styles.latestRow}>
                    <Text style={[styles.latestBig, { color: METRIC_COLOR[metric] }]}>{lastV}</Text>
                    <Text style={styles.latestUnit}>{unitLabel}</Text>
                    {series.length > 1 && (
                      <View style={[styles.deltaChip, up ? styles.deltaUp : styles.deltaDown]}>
                        <Text style={[styles.deltaText, { color: up ? colors.accent : colors.info }]}>
                          {up ? '▲' : '▼'} {Math.abs(delta)} {unitLabel} since {shortDate(firstP.date)}
                        </Text>
                      </View>
                    )}
                  </View>
                )
              })()}
          </View>
          {metric === 'bmi' &&
            child.height_cm != null &&
            (() => {
              const m = ageInMonths(child.birth_date)
              const bmiV = bmi(child.weight_kg, child.height_cm)
              const bmiPct = bmiForAgePercentile(m, child.sex, bmiV)
              // Youth (2–20): BMI-for-age percentile against the CDC charts.
              if (bmiPct != null) {
                return (
                  <>
                    <View style={styles.bmiBadge}>
                      <Text style={styles.bmiBadgeText}>
                        {classifyBmiPercentile(bmiPct)} · {ordinal(bmiPct)} percentile
                      </Text>
                    </View>
                    <Text style={styles.bmiCaveat}>
                      A screening estimate from CDC charts — not a diagnosis. Only a
                      paediatrician can assess your child's weight.
                    </Text>
                  </>
                )
              }
              // Adults (20+): the age charts no longer apply — use adult BMI bands.
              if (m > 240) {
                return (
                  <>
                    <View style={styles.bmiBadge}>
                      <Text style={styles.bmiBadgeText}>
                        {classifyAdultBmi(bmiV)} · BMI {Math.round(bmiV * 10) / 10}
                      </Text>
                    </View>
                    <Text style={styles.bmiCaveat}>
                      A general adult BMI range — not a diagnosis. BMI doesn't capture
                      muscle or body composition; a clinician reads it with the full picture.
                    </Text>
                  </>
                )
              }
              return null
            })()}
          <GrowthLineChart
            points={series}
            unitLabel={unitLabel}
            color={METRIC_COLOR[metric]}
            bands={bands}
            target={metric === 'weight' && goal ? toDisp(goal.targetWeightKg) : undefined}
          />
          {series.length > 1 && (
            <View style={styles.trendBadge}>
              <Ionicons
                name={gain >= 0 ? 'trending-up' : 'trending-down'}
                size={13}
                color={colors.accent}
              />
              <Text style={styles.trendBadgeText}>
                {gain >= 0 ? '+' : ''}
                {gain} {unitLabel} since first recorded
              </Text>
            </View>
          )}
          {trendNote && (
            <View style={styles.insight}>
              <Ionicons name="pulse" size={16} color={colors.accent} />
              <Text style={styles.insightText}>{trendNote}</Text>
            </View>
          )}
        </View>
      ) : (
        <EmptyState
          icon="trending-up"
          title={`Track ${child.name}'s growth`}
          subtitle={
            history.length === 0
              ? `Log a height & weight to see ${child.name}'s percentiles and trend.`
              : `Log another measurement on a later date to see the growth trend here.`
          }
          cta={{
            label: 'Log a measurement',
            icon: 'add',
            onPress: () => router.push(`/log-measurement/${id}`),
          }}
        />
      )

  return (
    <View style={styles.screen}>
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ScreenHero
        eyebrow="Growth"
        title={`${child.name}'s growth`}
        sub={history[0] ? `Last measured ${timeAgo(history[0].date)}` : 'Log a measurement to begin'}
      />
      <PrimaryButton
        label="Log a measurement"
        icon="add"
        onPress={() => router.push(`/log-measurement/${id}`)}
      />

      {growthSection}

      {/* Weight goal */}
      <View style={styles.goalCard}>
        <View style={styles.goalHead}>
          <View style={styles.goalIconChip}>
            <Ionicons name="flag" size={15} color={colors.pop} />
          </View>
          <Text style={styles.goalTitle}>Weight goal</Text>
          {goal && !editingGoal && (
            <Pressable onPress={openGoalForm} hitSlop={8} accessibilityRole="button" accessibilityLabel="Edit weight goal">
              <Text style={styles.goalEdit}>Edit</Text>
            </Pressable>
          )}
        </View>

        {suggestion &&
          (() => {
            const inRange =
              child.weight_kg >= suggestion.low && child.weight_kg <= suggestion.high
            const status = inRange
              ? 'In the healthy range'
              : child.weight_kg < suggestion.low
                ? 'Below typical'
                : 'Above typical'
            return (
              <View style={styles.statBlock}>
                <View style={[styles.statusChip, inRange ? styles.statusChipOk : styles.statusChipWarn]}>
                  <Text
                    style={[styles.statusChipText, { color: inRange ? colors.success : colors.warn }]}
                  >
                    {status}
                  </Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Typical for this age</Text>
                  <Text style={styles.statValue}>~{formatWeight(suggestion.typical, weightUnit)}</Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>Healthy range</Text>
                  <Text style={styles.statValue}>
                    {toDisp(suggestion.low)}–{toDisp(suggestion.high)} {wUnit}
                  </Text>
                </View>
                <View style={styles.statRow}>
                  <Text style={styles.statLabel}>{child.name} now</Text>
                  <Text style={[styles.statValue, styles.nowValue, { color: inRange ? colors.success : colors.warn }]}>
                    {formatWeight(child.weight_kg, weightUnit)}
                  </Text>
                </View>
              </View>
            )
          })()}

        {!editingGoal ? (
          goal ? (
            (() => {
              const remainingKg = goal.targetWeightKg - child.weight_kg
              const reached =
                (goal.targetWeightKg >= goal.startWeightKg && child.weight_kg >= goal.targetWeightKg) ||
                (goal.targetWeightKg <= goal.startWeightKg && child.weight_kg <= goal.targetWeightKg)
              const denom = goal.targetWeightKg - goal.startWeightKg
              const progress = denom === 0 ? 1 : Math.min(1, Math.max(0, (child.weight_kg - goal.startWeightKg) / denom))
              const pct = Math.round(progress * 100)
              const proj = goalProjection(goal, child.measurements, child.weight_kg)
              return (
                <View style={styles.goalPanel}>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Target</Text>
                    <Text style={styles.statValue}>{formatWeight(goal.targetWeightKg, weightUnit)}</Text>
                  </View>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>To go</Text>
                    <Text style={[styles.statValue, reached ? styles.goalReached : styles.goalRemaining]}>
                      {reached ? 'Reached 🎉' : `${toDisp(Math.abs(remainingKg))} ${wUnit}`}
                    </Text>
                  </View>
                  {goal.targetDate && (
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>By</Text>
                      <Text style={styles.statValue}>{longDate(goal.targetDate)}</Text>
                    </View>
                  )}

                  <View style={styles.barLabels}>
                    <Text style={styles.barEnd}>Start {formatWeight(goal.startWeightKg, weightUnit)}</Text>
                    <Text style={styles.barPct}>{pct}% there</Text>
                    <Text style={styles.barEnd}>Target {formatWeight(goal.targetWeightKg, weightUnit)}</Text>
                  </View>
                  <View style={styles.goalTrack}>
                    <View style={[styles.goalFill, { width: `${pct}%` }]} />
                  </View>

                  {(() => {
                    const TONE = {
                      good: { color: colors.success, chip: styles.statusChipOk, icon: 'checkmark-circle-outline' as const },
                      warn: { color: colors.warn, chip: styles.statusChipWarn, icon: 'time-outline' as const },
                      bad: { color: colors.danger, chip: styles.statusChipBad, icon: 'warning-outline' as const },
                      neutral: { color: colors.textMuted, chip: styles.statusChipNeutral, icon: 'add-circle-outline' as const },
                    }
                    const t = TONE[proj.tone]
                    const LABEL: Record<typeof proj.verdict, string> = {
                      'on-track': 'On track',
                      slow: 'Behind pace',
                      stalled: 'Holding steady',
                      reverse: 'Trending away',
                      reached: 'Goal reached',
                      insufficient: 'Add a reading',
                    }
                    const targetTxt = formatWeight(goal.targetWeightKg, weightUnit)
                    const rateAbs = Math.abs(Math.round(proj.ratePerWeekKg * wFactor * 10) / 10)
                    const rateHint = proj.ratePerWeekKg
                      ? ` (${proj.ratePerWeekKg < 0 ? 'losing' : 'gaining'} ~${rateAbs} ${wUnit}/wk)`
                      : ''
                    let sentence = ''
                    if (proj.verdict === 'on-track' && proj.projectedKg != null && goal.targetDate)
                      sentence = `At this pace${rateHint}, about ${formatWeight(proj.projectedKg, weightUnit)} by ${longDate(goal.targetDate)} — on track to reach ${targetTxt}.`
                    else if (proj.verdict === 'on-track' && proj.etaDate)
                      sentence = `At this pace${rateHint}, ${child.name} reaches ${targetTxt} around ${longDate(proj.etaDate)}.`
                    else if (proj.verdict === 'slow' && proj.projectedKg != null)
                      sentence = `At this pace${rateHint}, about ${formatWeight(proj.projectedKg, weightUnit)} by ${longDate(goal.targetDate!)} — short of the ${targetTxt} goal.`
                    else if (proj.verdict === 'stalled')
                      sentence = `${child.name}'s weight has held steady — not heading toward ${targetTxt} yet.`
                    else if (proj.verdict === 'reverse')
                      sentence = `Trending away from the goal${rateHint} — at this pace ${child.name} moves further from ${targetTxt}.`
                    else if (proj.verdict === 'insufficient')
                      sentence = `Log another measurement to see whether the trend is heading toward ${targetTxt}.`
                    const showNudge = proj.verdict === 'slow' || proj.verdict === 'stalled' || proj.verdict === 'reverse'
                    return (
                      <View style={styles.verdict}>
                        <View style={[styles.paceChip, t.chip]}>
                          <Ionicons name={t.icon} size={13} color={t.color} />
                          <Text style={[styles.statusChipText, { color: t.color }]}>{LABEL[proj.verdict]}</Text>
                        </View>
                        {!!sentence && <Text style={styles.verdictText}>{sentence}</Text>}
                        {showNudge && (
                          <Text style={styles.verdictNudge}>Worth a check-in with your paediatrician.</Text>
                        )}
                      </View>
                    )
                  })()}
                </View>
              )
            })()
          ) : (
            <Pressable
              style={styles.goalAddBtn}
              onPress={openGoalForm}
              accessibilityRole="button"
              accessibilityLabel="Set a weight goal"
            >
              <Ionicons name="add" size={16} color={colors.pop} />
              <Text style={styles.goalAddText}>Set a weight goal</Text>
            </Pressable>
          )
        ) : (
          <View style={styles.goalForm}>
            {goalError && <Text style={styles.goalErrorText}>{goalError}</Text>}
            {suggestion && (
              <Pressable
                style={styles.goalUseChip}
                onPress={() => setGoalInput(String(toDisp(suggestion.typical)))}
                accessibilityRole="button"
                accessibilityLabel={`Use a typical healthy weight of about ${formatWeight(suggestion.typical, weightUnit)}`}
              >
                <Ionicons name="sparkles-outline" size={13} color={colors.accent} />
                <Text style={styles.goalUseChipText}>Use ~{formatWeight(suggestion.typical, weightUnit)}</Text>
              </Pressable>
            )}
            <TextInput
              style={styles.goalFormInput}
              placeholder={`Target weight (${wUnit})`}
              placeholderTextColor={colors.placeholder}
              value={goalInput}
              onChangeText={setGoalInput}
              keyboardType="decimal-pad"
            />
            {!goalDateOn ? (
              <Pressable style={styles.goalDateToggle} onPress={() => setGoalDateOn(true)} accessibilityRole="button">
                <Ionicons name="calendar-outline" size={15} color={colors.primary} />
                <Text style={styles.goalDateToggleText}>Set a target date (optional)</Text>
              </Pressable>
            ) : (
              <>
                <View style={styles.goalDateBtn}>
                  <Text style={styles.goalDateBtnText}>
                    By {goalDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </Text>
                  <View style={styles.goalDateBtnActions}>
                    <Pressable onPress={() => setShowGoalPicker(true)} hitSlop={8}>
                      <Text style={styles.goalDateChange}>Change</Text>
                    </Pressable>
                    <Pressable onPress={() => setGoalDateOn(false)} hitSlop={8} accessibilityLabel="Remove target date">
                      <Ionicons name="close-circle" size={16} color={colors.textFaint} />
                    </Pressable>
                  </View>
                </View>
                {showGoalPicker && (
                  <DateTimePicker
                    value={goalDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    minimumDate={new Date()}
                    onChange={onGoalDateChange}
                  />
                )}
                {Platform.OS === 'ios' && showGoalPicker && (
                  <Pressable style={styles.goalDoneBtn} onPress={() => setShowGoalPicker(false)}>
                    <Text style={styles.goalDoneText}>Done</Text>
                  </Pressable>
                )}
              </>
            )}
            <View style={styles.goalFormBtns}>
              <Pressable style={styles.goalCancel} onPress={() => setEditingGoal(false)}>
                <Text style={styles.goalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.goalSave} onPress={handleSaveGoal} accessibilityRole="button">
                <Text style={styles.goalSaveText}>Save goal</Text>
              </Pressable>
            </View>
            {goal && (
              <Pressable onPress={handleRemoveGoal} style={styles.goalRemove} accessibilityRole="button">
                <Text style={styles.goalRemoveText}>Remove goal</Text>
              </Pressable>
            )}
          </View>
        )}

        <Text style={styles.goalDisclaimer}>
          Anywhere in the healthy range is fine — children grow at their own pace. Set any target
          with your paediatrician.
        </Text>
      </View>

      {history.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            History · {history.length} reading{history.length === 1 ? '' : 's'}
          </Text>
          {history.map((m, i) => {
            // history is newest-first, so the previous reading is the next item.
            const prev = history[i + 1]
            const delta = prev ? deltaWeight(m.weight_kg, prev.weight_kg, weightUnit) : null
            return (
              <Pressable
                key={`${m.date}-${i}`}
                onLongPress={() => onDeleteMeasurement(m)}
                style={[styles.row, i === history.length - 1 && styles.rowLast]}
                accessibilityHint="Long-press to remove this measurement"
              >
                <Text style={styles.rowDate}>{longDate(m.date)}</Text>
                <View style={styles.rowRightWrap}>
                  {delta && (
                    <View style={[styles.deltaChip, delta.up ? styles.deltaUp : styles.deltaDown]}>
                      <Text
                        style={[styles.deltaText, { color: delta.up ? colors.accent : colors.info }]}
                      >
                        {delta.text}
                      </Text>
                    </View>
                  )}
                  <View style={styles.rowRight}>
                    <Text style={styles.rowWeight}>{formatWeight(m.weight_kg, weightUnit)}</Text>
                    {m.height_cm != null && (
                      <Text style={styles.rowSub}>
                        {m.height_cm} cm · BMI {bmi(m.weight_kg, m.height_cm)}
                      </Text>
                    )}
                  </View>
                </View>
              </Pressable>
            )
          })}
          <Text style={styles.hint}>Long-press an entry to remove it.</Text>
        </View>
      )}

      <Text style={styles.disclaimer}>
        Tracking your child's own trend over time is more meaningful than any
        single reading. Share these with your paediatrician at check-ups.
      </Text>
    </ScrollView>
      <ChildNavBar childId={id} />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 40 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  muted: { fontSize: 16, color: colors.textMuted },
  logBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: 15,
    marginBottom: 18,
    ...fabShadow,
  },
  logBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  lastMeasured: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
  },
  goalCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  goalHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  goalIconChip: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    backgroundColor: colors.popSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalTitle: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text },
  goalEdit: { fontSize: 14, fontWeight: '700', color: colors.primary },
  statBlock: { marginBottom: 12, gap: 7 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statLabel: { fontSize: 13, color: colors.textMuted },
  statValue: { fontSize: 14, fontWeight: '700', color: colors.text },
  nowValue: { fontSize: 16, fontWeight: '900' },
  statusChip: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 4,
  },
  statusChipOk: { backgroundColor: colors.successSoft },
  statusChipWarn: { backgroundColor: colors.warnSoft },
  statusChipBad: { backgroundColor: colors.dangerSoft },
  statusChipNeutral: { backgroundColor: colors.surfaceAlt },
  statusChipText: { fontSize: 12, fontWeight: '700' },
  verdict: { marginTop: 8 },
  verdictText: { fontSize: 13, color: colors.text, lineHeight: 19, marginTop: 6 },
  verdictNudge: { fontSize: 12, color: colors.textMuted, fontStyle: 'italic', marginTop: 4 },
  goalRemaining: { color: colors.pop },
  goalReached: { color: colors.accent },
  goalPanel: {
    backgroundColor: colors.primarySofter,
    borderRadius: radius.card,
    padding: 14,
    gap: 7,
    marginBottom: 4,
  },
  barLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  barEnd: { fontSize: 11, color: colors.textMuted },
  barPct: { fontSize: 11, fontWeight: '800', color: colors.text },
  paceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 4,
  },
  goalTrack: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.popSoft,
    overflow: 'hidden',
  },
  goalFill: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.pop,
    shadowColor: colors.pop,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 3,
  },
  goalAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: colors.pop,
    borderRadius: radius.pill,
    paddingVertical: 11,
  },
  goalAddText: { fontSize: 14, fontWeight: '800', color: colors.pop },
  goalForm: { gap: 10 },
  goalErrorText: { fontSize: 13, color: colors.danger },
  goalUseChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: colors.successSoft,
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  goalUseChipText: { fontSize: 13, fontWeight: '700', color: colors.accent },
  goalFormInput: {
    backgroundColor: colors.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  goalDateToggle: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 2 },
  goalDateToggleText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  goalDateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  goalDateBtnText: { fontSize: 15, color: colors.text },
  goalDateBtnActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  goalDateChange: { fontSize: 14, fontWeight: '700', color: colors.primary },
  goalDoneBtn: { alignSelf: 'flex-end', paddingVertical: 4 },
  goalDoneText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  goalFormBtns: { flexDirection: 'row', gap: 10 },
  goalCancel: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 13,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  goalCancelText: { fontSize: 15, fontWeight: '700', color: colors.textMuted },
  goalSave: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 13,
    borderRadius: radius.pill,
    backgroundColor: colors.pop,
    ...fabShadow,
  },
  goalSaveText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
  goalRemove: { alignSelf: 'center', paddingVertical: 6 },
  goalRemoveText: { fontSize: 14, fontWeight: '600', color: colors.danger },
  goalDisclaimer: { fontSize: 12, color: colors.textFaint, lineHeight: 17, marginTop: 12 },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    backgroundColor: colors.successSoft,
    borderRadius: radius.pill,
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginTop: 10,
  },
  trendBadgeText: { fontSize: 12, fontWeight: '700', color: colors.accent },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 16,
    ...shadow,
  },
  cardTitle: { fontSize: 13, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  noMargin: { marginBottom: 0 },
  chartHead: { marginBottom: 12 },
  metricEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  latestRow: { flexDirection: 'row', alignItems: 'flex-end', flexWrap: 'wrap', gap: 8 },
  latestBig: { fontSize: 32, fontWeight: '800', fontVariant: ['tabular-nums'], lineHeight: 34 },
  latestUnit: { fontSize: 16, fontWeight: '700', color: colors.textMuted, marginBottom: 3 },
  latestVal: { fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] },
  bmiBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.infoSoft,
    borderRadius: radius.pill,
    paddingVertical: 5,
    paddingHorizontal: 11,
    marginBottom: 10,
    marginTop: -2,
  },
  bmiBadgeText: { fontSize: 12, fontWeight: '700', color: colors.info },
  bmiCaveat: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
    marginTop: -4,
    marginBottom: 12,
  },
  emptyCard: {
    backgroundColor: colors.primarySofter,
    borderRadius: radius.card,
    padding: 18,
    marginBottom: 16,
  },
  emptyIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  emptyInterpretation: { fontSize: 14, color: colors.text, fontWeight: '600', lineHeight: 20, marginBottom: 8 },
  insight: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 10,
    backgroundColor: colors.primarySofter,
    borderRadius: 12,
    padding: 12,
  },
  insightText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 20 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0, paddingBottom: 2 },
  rowDate: { fontSize: 15, color: colors.text },
  rowRightWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  deltaChip: { borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3 },
  deltaUp: { backgroundColor: colors.successSoft },
  deltaDown: { backgroundColor: colors.infoSoft },
  deltaText: { fontSize: 11, fontWeight: '800' },
  rowRight: { alignItems: 'flex-end' },
  rowWeight: { fontSize: 15, fontWeight: '700', color: colors.primary },
  rowSub: { fontSize: 12, color: colors.textMuted, marginTop: 1 },
  hint: { fontSize: 12, color: colors.textFaint, marginTop: 10 },
  disclaimer: {
    fontSize: 12,
    color: colors.textFaint,
    lineHeight: 17,
    fontStyle: 'italic',
    marginTop: 4,
  },
})

import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { useSubscription } from './SubscriptionProvider'
import Paywall from './Paywall'
import { colors } from '../lib/theme'

// The whole app is premium: until an active subscription is confirmed, the only
// thing reachable is the paywall.
export default function PremiumGate({ children }: { children: React.ReactNode }) {
  const { isPremium, loading } = useSubscription()

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  if (!isPremium) return <Paywall />

  return <>{children}</>
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
})

import { useEffect, useState } from 'react'
import { useSubscription } from './SubscriptionProvider'
import Paywall from './Paywall'
import BootSplash from './BootSplash'

// Minimum time the branded boot screen stays up, so it reads as an intentional
// splash rather than a one-frame flash on fast boots.
const MIN_SPLASH_MS = 1100

// The whole app is premium: until an active subscription is confirmed, the only
// thing reachable is the paywall.
export default function PremiumGate({ children }: { children: React.ReactNode }) {
  const { isPremium, loading } = useSubscription()
  const [minElapsed, setMinElapsed] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setMinElapsed(true), MIN_SPLASH_MS)
    return () => clearTimeout(t)
  }, [])

  if (loading || !minElapsed) return <BootSplash />

  if (!isPremium) return <Paywall />

  return <>{children}</>
}

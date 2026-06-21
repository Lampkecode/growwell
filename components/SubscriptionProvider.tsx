import { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react'
import { AppState, AppStateStatus } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
// Type-only — erased at build time, safe in Expo Go.
import type { ProductSubscription } from 'react-native-iap'
import {
  storeAvailable,
  connectStore,
  disconnectStore,
  fetchPremiumProducts,
  isPremiumActive,
  buyPremium,
  completePurchase,
  openManageSubscriptions,
  addPurchaseListeners,
  getActivePlan,
  SKU_FOR_PLAN,
  type PlanId,
} from '../lib/subscription'
import { hasCompAccess, redeemCompCode } from '../lib/compAccess'
import { showToast } from '../lib/toast'

const CACHE_KEY = 'kidnutri_premium'

interface SubscriptionContextValue {
  isPremium: boolean
  activePlan: PlanId | null // 'monthly' | 'annual' when known (real builds only)
  loading: boolean // true until the first entitlement check resolves
  purchasing: boolean
  // Live store products keyed by plan; null until fetched (Expo Go/offline) or
  // for a plan not yet configured in the store (annual before 1.1.0 release).
  products: Record<PlanId, ProductSubscription | null>
  purchase: (plan: PlanId) => Promise<void>
  restore: () => Promise<void>
  manage: () => Promise<void>
  redeem: (code: string) => Promise<boolean> // free-access promo code
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null)

export function useSubscription(): SubscriptionContextValue {
  const ctx = useContext(SubscriptionContext)
  if (!ctx) throw new Error('useSubscription must be used within SubscriptionProvider')
  return ctx
}

export default function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [isPremium, setIsPremium] = useState(false)
  const [activePlan, setActivePlan] = useState<PlanId | null>(null)
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(false)
  const [products, setProducts] = useState<Record<PlanId, ProductSubscription | null>>({
    monthly: null,
    sixmonth: null,
    annual: null,
  })
  const connected = useRef(false)

  // Refresh entitlement from the store; falls back to the cached value on failure
  // so a flaky network doesn't lock a paying user out.
  const refresh = useCallback(async () => {
    // A redeemed free-access code always wins, even over the store result.
    if (await hasCompAccess()) {
      setIsPremium(true)
      setActivePlan(null) // comp access isn't a store plan
      return true
    }
    try {
      const active = await isPremiumActive()
      setIsPremium(active)
      setActivePlan(active ? await getActivePlan() : null)
      await AsyncStorage.setItem(CACHE_KEY, active ? '1' : '0')
      return active
    } catch {
      const cached = await AsyncStorage.getItem(CACHE_KEY)
      const active = cached === '1'
      setIsPremium(active)
      return active
    }
  }, [])

  useEffect(() => {
    // Expo Go can't load the IAP native module — unlock the app so development
    // isn't blocked behind the paywall. Real builds always run the full flow.
    if (!storeAvailable) {
      setIsPremium(true)
      setLoading(false)
      return
    }

    let cleanupListeners: (() => void) | undefined

    async function init() {
      // Optimistic: trust a redeemed code / the last known entitlement while the
      // store connects, so the app unlocks instantly.
      const cached = await AsyncStorage.getItem(CACHE_KEY)
      if (cached === '1' || (await hasCompAccess())) setIsPremium(true)

      try {
        await connectStore()
        connected.current = true

        // A delivered purchase (new buy OR restore) lands here.
        cleanupListeners = await addPurchaseListeners({
          onPurchase: async (p) => {
            try {
              await completePurchase(p)
              const active = await refresh()
              if (active) showToast('Welcome to GrowWell Premium 🎉')
            } catch {
              // leave entitlement as-is; next refresh reconciles
            } finally {
              setPurchasing(false)
            }
          },
          onError: (_message, isUserCancel, isDeferred) => {
            setPurchasing(false)
            if (isDeferred) {
              showToast('Waiting for approval to finish the purchase.')
            } else if (!isUserCancel) {
              showToast('Purchase could not be completed.')
            }
          },
        })

        fetchPremiumProducts()
          .then((list) => {
            const byId = (id: string) => list.find((p) => p.id === id) ?? null
            setProducts({
              monthly: byId(SKU_FOR_PLAN.monthly),
              sixmonth: byId(SKU_FOR_PLAN.sixmonth),
              annual: byId(SKU_FOR_PLAN.annual),
            })
          })
          .catch(() => {})
        await refresh()
      } catch {
        // Store unavailable: keep cached value.
      } finally {
        setLoading(false)
      }
    }

    init()

    // Re-check when the app returns to the foreground (renewals, expiry, refunds).
    const onAppState = (state: AppStateStatus) => {
      if (state === 'active' && connected.current) refresh()
    }
    const appStateSub = AppState.addEventListener('change', onAppState)

    return () => {
      cleanupListeners?.()
      appStateSub.remove()
      if (connected.current) disconnectStore().catch(() => {})
    }
  }, [refresh])

  const purchase = useCallback(async (plan: PlanId) => {
    if (!storeAvailable) return
    setPurchasing(true)
    try {
      await buyPremium(products[plan], SKU_FOR_PLAN[plan])
    } catch {
      showToast('Could not start the purchase.')
    } finally {
      // Clear the spinner once the request is handed to StoreKit. The outcome —
      // including an ask-to-buy "deferred" approval that can arrive much later —
      // is delivered asynchronously via the purchase listeners (which unlock the
      // app), so we must never keep spinning while waiting on it.
      setPurchasing(false)
    }
  }, [products])

  const restore = useCallback(async () => {
    const active = await refresh()
    showToast(active ? 'Subscription restored.' : 'No active subscription found.')
  }, [refresh])

  const manage = useCallback(async () => {
    try {
      await openManageSubscriptions()
    } catch {
      // no-op
    }
  }, [])

  // Redeem a free-access promo code. On success the app unlocks immediately.
  const redeem = useCallback(async (code: string) => {
    const ok = await redeemCompCode(code)
    if (ok) {
      setIsPremium(true)
      showToast('Unlocked — enjoy GrowWell ✨')
    }
    return ok
  }, [])

  return (
    <SubscriptionContext.Provider
      value={{ isPremium, activePlan, loading, purchasing, products, purchase, restore, manage, redeem }}
    >
      {children}
    </SubscriptionContext.Provider>
  )
}

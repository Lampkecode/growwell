import { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react'
import { AppState, AppStateStatus } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
// Type-only — erased at build time, safe in Expo Go.
import type { ProductSubscription } from 'react-native-iap'
import {
  storeAvailable,
  connectStore,
  disconnectStore,
  fetchPremiumProduct,
  isPremiumActive,
  buyPremium,
  completePurchase,
  openManageSubscriptions,
  addPurchaseListeners,
} from '../lib/subscription'
import { showToast } from '../lib/toast'

const CACHE_KEY = 'kidnutri_premium'

interface SubscriptionContextValue {
  isPremium: boolean
  loading: boolean // true until the first entitlement check resolves
  purchasing: boolean
  product: ProductSubscription | null
  purchase: () => Promise<void>
  restore: () => Promise<void>
  manage: () => Promise<void>
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null)

export function useSubscription(): SubscriptionContextValue {
  const ctx = useContext(SubscriptionContext)
  if (!ctx) throw new Error('useSubscription must be used within SubscriptionProvider')
  return ctx
}

export default function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [isPremium, setIsPremium] = useState(false)
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(false)
  const [product, setProduct] = useState<ProductSubscription | null>(null)
  const connected = useRef(false)

  // Refresh entitlement from the store; falls back to the cached value on failure
  // so a flaky network doesn't lock a paying user out.
  const refresh = useCallback(async () => {
    try {
      const active = await isPremiumActive()
      setIsPremium(active)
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
      // Optimistic: trust the last known entitlement while the store connects.
      const cached = await AsyncStorage.getItem(CACHE_KEY)
      if (cached === '1') setIsPremium(true)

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
          onError: (_message, isUserCancel) => {
            setPurchasing(false)
            if (!isUserCancel) showToast('Purchase could not be completed.')
          },
        })

        fetchPremiumProduct().then(setProduct).catch(() => {})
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

  const purchase = useCallback(async () => {
    if (!storeAvailable) return
    setPurchasing(true)
    try {
      await buyPremium(product)
    } catch {
      setPurchasing(false)
      showToast('Could not start the purchase.')
    }
  }, [product])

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

  return (
    <SubscriptionContext.Provider
      value={{ isPremium, loading, purchasing, product, purchase, restore, manage }}
    >
      {children}
    </SubscriptionContext.Provider>
  )
}

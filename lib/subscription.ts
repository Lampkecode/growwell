import Constants, { ExecutionEnvironment } from 'expo-constants'
// Type-only imports are erased at build time, so they never trigger the native
// module load — safe to import even in Expo Go.
import type { ProductSubscription, Purchase } from 'react-native-iap'

// Single auto-renewable subscription that unlocks the whole app. The same
// product ID is configured in App Store Connect and Google Play Console.
export const PREMIUM_SKU = 'growwell_premium_monthly'

// react-native-iap is a native (Nitro) module that Expo Go can't load. Detect
// Expo Go so we only ever lazy-load the module inside real dev/production builds.
export const storeAvailable =
  Constants.executionEnvironment !== ExecutionEnvironment.StoreClient

// Lazy import: the native side-effect runs only when this is first awaited,
// i.e. never in Expo Go. The module is cached after the first call.
async function iap() {
  return import('react-native-iap')
}

export async function connectStore(): Promise<void> {
  if (!storeAvailable) return
  const { initConnection } = await iap()
  await initConnection()
}

export async function disconnectStore(): Promise<void> {
  if (!storeAvailable) return
  const { endConnection } = await iap()
  await endConnection()
}

// The subscription product (for live price/title display). Null if the store
// hasn't returned it (Expo Go, offline, not yet configured, or sandbox hiccup).
export async function fetchPremiumProduct(): Promise<ProductSubscription | null> {
  if (!storeAvailable) return null
  const { fetchProducts } = await iap()
  const result = await fetchProducts({ skus: [PREMIUM_SKU], type: 'subs' })
  const list = (result ?? []) as ProductSubscription[]
  return list[0] ?? null
}

// True when the store reports an active (incl. trial / grace) subscription.
export async function isPremiumActive(): Promise<boolean> {
  if (!storeAvailable) return false
  const { getActiveSubscriptions } = await iap()
  const active = await getActiveSubscriptions([PREMIUM_SKU])
  return active.some((s) => s.isActive)
}

// Kicks off the purchase. The result arrives asynchronously via the listeners
// registered in addPurchaseListeners().
export async function buyPremium(product: ProductSubscription | null): Promise<void> {
  if (!storeAvailable) return
  const { requestPurchase } = await iap()
  // Android subscriptions must be purchased against a specific offer token.
  const offerToken =
    product && 'subscriptionOfferDetailsAndroid' in product
      ? product.subscriptionOfferDetailsAndroid?.[0]?.offerToken
      : undefined

  await requestPurchase({
    type: 'subs',
    request: {
      apple: { sku: PREMIUM_SKU },
      google: {
        skus: [PREMIUM_SKU],
        subscriptionOffers: offerToken
          ? [{ sku: PREMIUM_SKU, offerToken }]
          : undefined,
      },
    },
  })
}

// Acknowledge/finish a delivered transaction so the store stops re-delivering
// it. Subscriptions are non-consumable.
export async function completePurchase(purchase: Purchase): Promise<void> {
  if (!storeAvailable) return
  const { finishTransaction } = await iap()
  await finishTransaction({ purchase, isConsumable: false })
}

// Opens the system's manage-subscriptions screen (App Store / Play).
export async function openManageSubscriptions(): Promise<void> {
  if (!storeAvailable) return
  const { deepLinkToSubscriptions } = await iap()
  await deepLinkToSubscriptions()
}

export interface PurchaseHandlers {
  onPurchase: (purchase: Purchase) => void
  // isDeferred = an ask-to-buy / Family Sharing purchase awaiting a parent's
  // approval (StoreKit DeferredPayment) — pending, not a failure.
  onError: (message: string, isUserCancel: boolean, isDeferred: boolean) => void
}

// Registers the purchase/error listeners and returns a cleanup function.
// No-op (and no native load) in Expo Go.
export async function addPurchaseListeners(
  handlers: PurchaseHandlers
): Promise<() => void> {
  if (!storeAvailable) return () => {}
  const { purchaseUpdatedListener, purchaseErrorListener, ErrorCode } = await iap()
  const updateSub = purchaseUpdatedListener((p) => handlers.onPurchase(p))
  const errorSub = purchaseErrorListener((e) =>
    handlers.onError(
      e.message,
      e.code === ErrorCode.UserCancelled,
      e.code === ErrorCode.DeferredPayment
    )
  )
  return () => {
    updateSub.remove()
    errorSub.remove()
  }
}

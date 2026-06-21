import Constants, { ExecutionEnvironment } from 'expo-constants'
// Type-only imports are erased at build time, so they never trigger the native
// module load — safe to import even in Expo Go.
import type { ProductSubscription, Purchase } from 'react-native-iap'

// Auto-renewable subscriptions that unlock the whole app. Both live in one
// subscription group; the same product IDs are configured in App Store Connect
// and Google Play Console. Monthly ships in 1.0.0; annual is added in 1.1.0.
export const PREMIUM_SKU = 'growwell_premium_monthly'
export const PREMIUM_SIXMONTH_SKU = 'growwell_premium_6month'
export const PREMIUM_ANNUAL_SKU = 'growwell_premium_annual'
export const PREMIUM_SKUS = [PREMIUM_SKU, PREMIUM_SIXMONTH_SKU, PREMIUM_ANNUAL_SKU]

export type PlanId = 'monthly' | 'sixmonth' | 'annual'
export const SKU_FOR_PLAN: Record<PlanId, string> = {
  monthly: PREMIUM_SKU,
  sixmonth: PREMIUM_SIXMONTH_SKU,
  annual: PREMIUM_ANNUAL_SKU,
}

// Pure: which plan a store product id belongs to, or null if it's neither of
// ours. Used to label the active subscription in Settings.
export function planFromSku(sku: string | null | undefined): PlanId | null {
  if (!sku) return null
  if (sku === PREMIUM_SKU) return 'monthly'
  if (sku === PREMIUM_SIXMONTH_SKU) return 'sixmonth'
  if (sku === PREMIUM_ANNUAL_SKU) return 'annual'
  return null
}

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

// The subscription products (for live price/title display). Empty if the store
// hasn't returned them (Expo Go, offline, not yet configured, or sandbox hiccup).
// The annual SKU only exists once configured in the stores — the array may hold
// just the monthly product until then.
export async function fetchPremiumProducts(): Promise<ProductSubscription[]> {
  if (!storeAvailable) return []
  const { fetchProducts } = await iap()
  const result = await fetchProducts({ skus: PREMIUM_SKUS, type: 'subs' })
  return (result ?? []) as ProductSubscription[]
}

// True when the store reports an active (incl. trial / grace) subscription on
// either plan.
export async function isPremiumActive(): Promise<boolean> {
  if (!storeAvailable) return false
  const { getActiveSubscriptions } = await iap()
  const active = await getActiveSubscriptions(PREMIUM_SKUS)
  return active.some((s) => s.isActive)
}

// Which plan is currently active ('monthly' | 'annual'), or null when none is
// active or the store can't say (Expo Go, offline, comp access). Lets Settings
// label the subscription precisely without changing the entitlement logic.
export async function getActivePlan(): Promise<PlanId | null> {
  if (!storeAvailable) return null
  try {
    const { getActiveSubscriptions } = await iap()
    const active = await getActiveSubscriptions(PREMIUM_SKUS)
    const sub = active.find((s) => s.isActive)
    return planFromSku((sub as { productId?: string } | undefined)?.productId)
  } catch {
    return null
  }
}

// Kicks off the purchase of a specific plan's SKU. The result arrives
// asynchronously via the listeners registered in addPurchaseListeners().
// `product` is that plan's product (used for the Android offer token).
export async function buyPremium(
  product: ProductSubscription | null,
  sku: string = PREMIUM_SKU
): Promise<void> {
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
      apple: { sku },
      google: {
        skus: [sku],
        subscriptionOffers: offerToken ? [{ sku, offerToken }] : undefined,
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

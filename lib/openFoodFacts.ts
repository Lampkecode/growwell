// Looks up packaged foods by barcode via Open Food Facts (open data, no API key).
// The mapper is pure so it can be unit-tested against a saved JSON fixture.

export interface ScannedFood {
  name: string
  serving: string
  calories: number
  protein: number
  fat: number
  carbs: number
  fiber: number
  sodium: number // mg
}

// Minimal shape of the OFF v2 product response we read.
interface OffResponse {
  status?: number
  product?: {
    product_name?: string
    generic_name?: string
    brands?: string
    serving_size?: string
    serving_quantity?: number | string
    nutriments?: Record<string, number | string | undefined>
  }
}

function num(v: number | string | undefined): number | null {
  if (v == null) return null
  const n = typeof v === 'number' ? v : parseFloat(v)
  return Number.isFinite(n) ? n : null
}

function round(n: number, dp = 0): number {
  const f = 10 ** dp
  return Math.round(n * f) / f
}

// Pure: turn an Open Food Facts product response into a ScannedFood, scaled to
// one serving (falls back to per-100g when no serving size is given). Returns
// null when the barcode isn't a known product.
export function mapOffProduct(json: OffResponse): ScannedFood | null {
  if (json.status !== 1 || !json.product) return null
  const p = json.product
  const name = (p.product_name || p.generic_name || p.brands || '').trim()
  if (!name) return null

  const n = p.nutriments ?? {}
  const servingG = num(p.serving_quantity)
  const grams = servingG && servingG > 0 ? servingG : 100
  const factor = grams / 100

  // Energy: prefer kcal; otherwise convert kJ → kcal.
  const kcal100 = num(n['energy-kcal_100g']) ?? num(n['energy-kcal'])
  const kj100 = num(n['energy_100g']) ?? num(n['energy'])
  const energy100 = kcal100 ?? (kj100 != null ? kj100 / 4.184 : 0)

  const per = (key: string) => (num(n[key]) ?? 0) * factor

  return {
    name,
    serving: p.serving_size?.trim() || `${round(grams)} g`,
    calories: round(energy100 * factor),
    protein: round(per('proteins_100g'), 1),
    fat: round(per('fat_100g'), 1),
    carbs: round(per('carbohydrates_100g'), 1),
    fiber: round(per('fiber_100g'), 1),
    sodium: round(per('sodium_100g') * 1000), // OFF gives sodium in g → mg
  }
}

// Fetches a product by barcode. Returns null on not-found, offline, or error —
// the caller falls back to manual entry.
export async function fetchProductByBarcode(barcode: string): Promise<ScannedFood | null> {
  const fields = 'product_name,generic_name,brands,nutriments,serving_size,serving_quantity'
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(
    barcode
  )}?fields=${fields}`
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'GrowWell/1.0 (childnutrition app)' },
    })
    if (!res.ok) return null
    const json = (await res.json()) as OffResponse
    return mapOffProduct(json)
  } catch {
    return null
  }
}

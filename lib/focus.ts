import { FOCUS_BANDS, Focus, resolveFocus } from '../data/focus'
import { Sex } from '../types'
import { ageInMonths } from './nutrition'

export function getFocus(birthDate: string, sex: Sex): Focus {
  const months = ageInMonths(birthDate)
  const band =
    FOCUS_BANDS.find((b) => months >= b.minMonths && months <= b.maxMonths) ??
    FOCUS_BANDS[FOCUS_BANDS.length - 1]
  return resolveFocus(band.focus, sex)
}

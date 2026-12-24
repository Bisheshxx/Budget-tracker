import { CATEGORY_COLOR_TOKENS } from '../constants/categories.constant'

/**
 * The theme token a stored category colour is drawn with, or null for a value
 * outside the swatch list (an old or hand-edited row): the caller then falls
 * back to the stored hex. Swatches compare case-insensitively.
 */
export function categoryColorToken(colorHex: string | null | undefined) {
  if (!colorHex) return null
  const swatch = Object.keys(CATEGORY_COLOR_TOKENS).find(
    (hex) => hex.toLowerCase() === colorHex.toLowerCase(),
  ) as keyof typeof CATEGORY_COLOR_TOKENS | undefined
  return swatch ? CATEGORY_COLOR_TOKENS[swatch] : null
}

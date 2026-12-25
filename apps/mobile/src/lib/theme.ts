import { categoryColorToken } from '@budget/domain/utils/category-color.util'
import { palette } from '@budget/tokens/palette'
import type { ColorMode } from '@budget/tokens/palette'

/**
 * The resolved palette for a colour scheme, for the few places that need a
 * colour value rather than a className (navigator backgrounds, the status bar,
 * icon colours). Everything else uses the NativeWind utilities.
 */
export function themeColors(scheme: ColorMode | null | undefined) {
  return palette[scheme === 'dark' ? 'dark' : 'light']
}

/**
 * The colour to draw a category with: its `category-*` token for the scheme
 * (ADR 0017), or the stored hex when it isn't one of the swatches.
 */
export function categoryColor(
  colorHex: string | null | undefined,
  scheme: ColorMode | null | undefined,
): string | undefined {
  const token = categoryColorToken(colorHex)
  const colors: Readonly<Record<string, string | undefined>> =
    themeColors(scheme)
  return (token && colors[token]) || colorHex || undefined
}

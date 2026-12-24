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

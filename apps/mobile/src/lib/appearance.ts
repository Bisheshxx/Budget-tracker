import { colorScheme } from 'nativewind'
import type { DevicePreferences } from '@budget/ledger/preferences'
import { APPEARANCE_KEY, parseAppearance } from '@/lib/appearance-preference'
import type { Appearance } from '@/lib/appearance-preference'

/** Draw the app in the remembered appearance; called once at start. */
export function applyStoredAppearance(preferences: DevicePreferences) {
  colorScheme.set(parseAppearance(preferences.get(APPEARANCE_KEY)))
}

/** Change the appearance and remember it on this device. */
export function setAppearance(
  preferences: DevicePreferences,
  appearance: Appearance,
) {
  preferences.set(APPEARANCE_KEY, appearance)
  colorScheme.set(appearance)
}

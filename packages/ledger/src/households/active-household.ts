import type { DevicePreferences } from '../preferences'

// Which Household the user last chose to look at, remembered per profile in
// the device's preferences. This is a device preference, not server state and
// not something that grants access: the id is only ever matched against the
// Households the backend says the user belongs to
// (HouseholdService.resolveActive).
//
// Deliberately not in a zustand store: a module singleton is shared across
// SSR requests and must never hold per-user data (ADR 0007).

const storageKey = (profileId: string) => `budget:active-household:${profileId}`

export function readActiveHouseholdId(
  preferences: DevicePreferences,
  profileId: string,
): string | null {
  return preferences.get(storageKey(profileId))
}

export function writeActiveHouseholdId(
  preferences: DevicePreferences,
  profileId: string,
  id: string,
): void {
  preferences.set(storageKey(profileId), id)
}

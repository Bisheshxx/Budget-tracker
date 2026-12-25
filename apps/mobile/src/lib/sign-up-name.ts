import type { DevicePreferences } from '@budget/ledger/preferences'

// The name typed when signing up waits here until Onboarding saves it to the
// profile: the account can't be used before its email is confirmed. Kept per
// address, so another account on this phone never gets it.
const nameKey = (email: string) =>
  `budget:sign-up-name:${email.trim().toLowerCase()}`

export function rememberSignUpName(
  preferences: DevicePreferences,
  email: string,
  name: string,
) {
  preferences.set(nameKey(email), name)
}

export function readSignUpName(
  preferences: DevicePreferences,
  email: string | null | undefined,
): string | null {
  return email ? preferences.get(nameKey(email)) : null
}

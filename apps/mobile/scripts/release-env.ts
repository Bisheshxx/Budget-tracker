// What is wrong with the API URL a release would be built with, or null when
// it is fine. EXPO_PUBLIC_* values are compiled into the bundle, and
// src/composition.ts falls back to localhost, so a release built without the
// variable would install and then fail every request.
export function releaseApiUrlProblem(value: string | undefined): string | null {
  if (!value) return 'EXPO_PUBLIC_API_URL is not set'
  if (!URL.canParse(value)) return 'EXPO_PUBLIC_API_URL is not a valid URL'
  // iOS and Android both block plain http in release builds.
  if (new URL(value).protocol !== 'https:') {
    return 'EXPO_PUBLIC_API_URL must use https'
  }
  return null
}

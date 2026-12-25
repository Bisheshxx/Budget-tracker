/** The addresses compiled into a release: the API, and the web app (invite links). */
export const RELEASE_URLS = ['EXPO_PUBLIC_API_URL', 'EXPO_PUBLIC_WEB_URL']

// What is wrong with a URL a release would be built with, or null when it is
// fine. EXPO_PUBLIC_* values are compiled into the bundle, and
// src/composition.ts falls back to localhost, so a release built without them
// would install and then fail every request or share dead invite links.
export function releaseUrlProblem(
  name: string,
  value: string | undefined,
): string | null {
  if (!value) return `${name} is not set`
  if (!URL.canParse(value)) return `${name} is not a valid URL`
  // iOS and Android both block plain http in release builds.
  if (new URL(value).protocol !== 'https:') return `${name} must use https`
  return null
}

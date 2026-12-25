import { timeZoneLabel } from '@budget/ledger/households/time-zone.util'

/**
 * The zones to offer for a search: those whose name contains every word
 * typed, at most `limit`. Nothing until something is typed, since the whole
 * list is too long to scroll.
 */
export function matchTimeZones(
  zones: readonly string[],
  query: string,
  limit = 6,
): string[] {
  const words = query
    .toLowerCase()
    .split(/[\s/_]+/)
    .filter(Boolean)
  if (words.length === 0) return []
  return zones
    .filter((zone) => {
      const name = `${zone} ${timeZoneLabel(zone)}`.toLowerCase()
      return words.every((word) => name.includes(word))
    })
    .slice(0, limit)
}

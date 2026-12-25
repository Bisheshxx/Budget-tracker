import { timeZoneLabel } from '@budget/ledger/households/time-zone.util'

/** Offered before anything is searched, as in the design. */
const FEATURED = [
  'America/New_York',
  'Europe/London',
  'Asia/Kathmandu',
  'Australia/Sydney',
]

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

/** The phone's zone, the chosen one, then a few well-known ones; no repeats. */
export function suggestedZones(chosen: string, device: string): string[] {
  return [...new Set([device, chosen, ...FEATURED])]
}

/** The place a zone is named after, e.g. "New York". */
export function zoneCity(zone: string): string {
  return timeZoneLabel(zone).split('/').at(-1) ?? zone
}

/** How far a zone is from UTC right now, e.g. "UTC+5:45". */
export function zoneOffset(zone: string, now: Date = new Date()): string {
  // Hermes has no `timeZoneName: 'shortOffset'`, so read the zone's own clock
  // and compare it with UTC.
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(now)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0)
  const local = Date.UTC(
    part('year'),
    part('month') - 1,
    part('day'),
    part('hour') % 24,
    part('minute'),
  )
  const minutes = Math.round(
    local / 60_000 - Math.floor(now.getTime() / 60_000),
  )
  const size = Math.abs(minutes)
  const rest = size % 60 ? `:${String(size % 60).padStart(2, '0')}` : ''
  return `UTC${minutes < 0 ? '−' : '+'}${Math.floor(size / 60)}${rest}`
}

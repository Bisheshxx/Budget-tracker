// IANA time-zone helpers for the Household time zone (see CONTEXT.md).

/** Whether the runtime recognises `timeZone` as an IANA zone name. */
export function isKnownTimeZone(timeZone: string): boolean {
  if (!timeZone) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone })
    return true
  } catch {
    return false
  }
}

// Offered where the runtime can't list its zones: Hermes, the JavaScript engine
// on phones, has no Intl.supportedValuesOf. The caller adds the device's own.
const COMMON_TIME_ZONES = [
  'Africa/Cairo',
  'Africa/Johannesburg',
  'Africa/Lagos',
  'Africa/Nairobi',
  'America/Anchorage',
  'America/Argentina/Buenos_Aires',
  'America/Bogota',
  'America/Chicago',
  'America/Denver',
  'America/Halifax',
  'America/Lima',
  'America/Los_Angeles',
  'America/Mexico_City',
  'America/New_York',
  'America/Phoenix',
  'America/Santiago',
  'America/Sao_Paulo',
  'America/St_Johns',
  'America/Toronto',
  'America/Vancouver',
  'Asia/Bangkok',
  'Asia/Colombo',
  'Asia/Dhaka',
  'Asia/Dubai',
  'Asia/Ho_Chi_Minh',
  'Asia/Hong_Kong',
  'Asia/Jakarta',
  'Asia/Karachi',
  'Asia/Kathmandu',
  'Asia/Kolkata',
  'Asia/Kuala_Lumpur',
  'Asia/Manila',
  'Asia/Riyadh',
  'Asia/Seoul',
  'Asia/Shanghai',
  'Asia/Singapore',
  'Asia/Taipei',
  'Asia/Tehran',
  'Asia/Tokyo',
  'Atlantic/Reykjavik',
  'Australia/Adelaide',
  'Australia/Brisbane',
  'Australia/Darwin',
  'Australia/Hobart',
  'Australia/Melbourne',
  'Australia/Perth',
  'Australia/Sydney',
  'Europe/Amsterdam',
  'Europe/Athens',
  'Europe/Berlin',
  'Europe/Dublin',
  'Europe/Istanbul',
  'Europe/Lisbon',
  'Europe/London',
  'Europe/Madrid',
  'Europe/Moscow',
  'Europe/Paris',
  'Europe/Rome',
  'Europe/Stockholm',
  'Europe/Warsaw',
  'Europe/Zurich',
  'Pacific/Auckland',
  'Pacific/Fiji',
  'Pacific/Honolulu',
]

function runtimeTimeZones(): readonly string[] {
  // Typed as always present, but missing at run time on Hermes.
  const list = Intl.supportedValuesOf as
    | typeof Intl.supportedValuesOf
    | undefined
  return list ? list('timeZone') : COMMON_TIME_ZONES
}

/**
 * Every zone the picker offers, sorted. `always` are added on top of the
 * runtime's own list, which omits "UTC" and can lag behind a device's zone.
 */
export function listTimeZones(always: readonly string[] = []): string[] {
  const zones = new Set([
    ...always.filter(isKnownTimeZone),
    'UTC',
    ...runtimeTimeZones(),
  ])
  return [...zones].sort((a, b) => a.localeCompare(b))
}

/** "Pacific/Port_Moresby" reads better as "Pacific/Port Moresby". */
export function timeZoneLabel(timeZone: string): string {
  return timeZone.replaceAll('_', ' ')
}

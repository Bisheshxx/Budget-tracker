/**
 * An amount as it is typed: digits and one decimal point. A decimal keyboard
 * offers a comma in many countries, so that counts as the point.
 */
export function cleanAmount(text: string): string {
  const [whole, ...rest] = text
    .replace(/,/g, '.')
    .replace(/[^0-9.]/g, '')
    .split('.')
  return rest.length === 0 ? whole : `${whole}.${rest.join('')}`
}

/** A typed amount in cents, or null while it isn't one above zero. */
export function typedCents(text: unknown): number | null {
  const amount = typeof text === 'string' ? Number.parseFloat(text) : Number.NaN
  return amount > 0 ? Math.round(amount * 100) : null
}

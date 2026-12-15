// Small wire-format helpers shared by the API adapters (ADR 0013).

/**
 * The OpenAPI types show every integer as `number | string` because ASP.NET
 * *accepts* numeric strings. The API always *sends* JSON numbers, so this only
 * narrows the type (and parses a string defensively).
 */
export function num(value: number | string): number {
  return typeof value === 'number' ? value : Number(value)
}

/** Same as `num`, for nullable fields. */
export function numOrNull(value: number | string | null): number | null {
  return value === null ? null : num(value)
}

/**
 * Headers for a create: a fresh `Idempotency-Key` per logical create, so a
 * retried request (the 401-refresh retry, a flaky network) can't post twice.
 * The 401 retry re-sends the same Request, so it carries the same key.
 */
export function idempotent(): { headers: { 'Idempotency-Key': string } } {
  return { headers: { 'Idempotency-Key': crypto.randomUUID() } }
}

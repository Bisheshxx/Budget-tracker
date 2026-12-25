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

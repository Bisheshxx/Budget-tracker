import { DataError } from './data-error'
import type { z } from 'zod'
import type { Page } from '#/shared/types/page.type'

// Opaque cursors for the Supabase adapters only. The ports take and return
// opaque strings (the API's shape); Supabase pages by keyset, so the adapter
// packs the last row's keyset into a base64url string and unpacks it on the
// next call. Deleted with the Supabase adapter (ADR 0013).

export function encodeCursor(keyset: Record<string, string>): string {
  return btoa(JSON.stringify(keyset))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

/**
 * Unpack a cursor and validate its keyset with `schema` before the adapter
 * interpolates it into a filter. Anything malformed or tampered with is a
 * `DataError('invalid')`.
 */
export function decodeCursor<T>(cursor: string, schema: z.ZodType<T>): T {
  try {
    const base64 = cursor.replace(/-/g, '+').replace(/_/g, '/')
    const parsed = schema.safeParse(JSON.parse(atob(base64)))
    if (parsed.success) return parsed.data
  } catch {
    // Not base64 or not JSON: fall through to the same error.
  }
  throw new DataError('invalid', 'That page link is no longer valid.')
}

/**
 * Wrap one keyset page: a full page may have more after it, so its last row
 * becomes the next cursor; a short page is the last one.
 */
export function toPage<T>(
  items: T[],
  limit: number,
  keysetOf: (last: T) => Record<string, string>,
): Page<T> {
  const nextCursor =
    items.length === limit && items.length > 0
      ? encodeCursor(keysetOf(items[items.length - 1]))
      : null
  return { items, nextCursor }
}

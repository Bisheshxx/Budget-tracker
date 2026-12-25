import { isDataError } from '@budget/api/data-error'

/**
 * Whether a failure is the app's or the connection's fault rather than the API
 * refusing something for a reason the user can act on.
 */
export function isUnexpected(err: unknown): boolean {
  return !isDataError(err) || err.code === 'network' || err.code === 'unknown'
}

/**
 * What to tell the user about a failure. The API's refusals are written for
 * them ("Incorrect email or password"); anything else is technical, so they
 * get the plain `fallback` instead.
 */
export function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && !isUnexpected(err) ? err.message : fallback
}

/** The notification for a failure nobody could have expected. */
export function unexpectedMessage(err: unknown): string {
  return isDataError(err) && err.code === 'network'
    ? "Can't connect right now. Check your internet and try again."
    : 'Something went wrong. Please try again.'
}

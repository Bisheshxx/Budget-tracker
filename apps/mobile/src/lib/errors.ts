/**
 * What to tell the user about a failure: the error's own message (a DataError
 * carries the API's `detail`, written for users) or the fallback.
 */
export function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback
}

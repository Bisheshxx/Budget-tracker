// The error half of the repository contract (see docs/adr/0011). Every
// repository implementation throws DataError and nothing else for a failed
// data call, so services, hooks and UI can branch on `code` without knowing
// which backend produced the failure.
//
// The codes map 1:1 onto the API's HTTP statuses:
//   invalid → 400/422, unauthenticated → 401, forbidden → 403, not-found → 404,
//   conflict → 409, rate-limited → 429, network → no response, unknown → 5xx.
//
// `reason` is the API's stable dotted code (`auth.email-unconfirmed`,
// `transaction.stale-version`, …; registry in the API's endpoints.md §11) for
// the few places that need finer branching than `code`. Undefined when the
// failure didn't come from the API (ADR 0013).
export type DataErrorCode =
  | 'invalid'
  | 'unauthenticated'
  | 'forbidden'
  | 'not-found'
  | 'conflict'
  | 'rate-limited'
  | 'network'
  | 'unknown'

export interface DataErrorOptions extends ErrorOptions {
  reason?: string
}

export class DataError extends Error {
  readonly code: DataErrorCode
  readonly reason: string | undefined

  constructor(
    code: DataErrorCode,
    message: string,
    options?: DataErrorOptions,
  ) {
    super(message, options)
    this.name = 'DataError'
    this.code = code
    this.reason = options?.reason
  }
}

export function isDataError(err: unknown): err is DataError {
  return err instanceof DataError
}

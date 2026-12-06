import { DataError } from '../data-error'
import type { DataErrorCode } from '../data-error'

// Anti-corruption layer for the API's failures (ADR 0011, 0013). The API
// answers every failure with RFC 9457 problem+json; this turns that, or a
// request that never got a response, into the app's DataError. `code` comes
// from the HTTP status, `reason` from the problem's dotted `code`, and the
// message is the problem's `detail`, which the API writes for users.

const STATUS_CODES: Record<number, DataErrorCode> = {
  400: 'invalid',
  401: 'unauthenticated',
  403: 'forbidden',
  404: 'not-found',
  409: 'conflict',
  422: 'invalid',
  429: 'rate-limited',
}

const FALLBACK_MESSAGES: Record<DataErrorCode, string> = {
  invalid: 'That request was not valid.',
  unauthenticated: 'You are not signed in.',
  forbidden: "You don't have permission to do that.",
  'not-found': 'That item no longer exists.',
  conflict: 'That conflicts with a change someone else made.',
  'rate-limited': 'Too many attempts. Wait a moment and try again.',
  network: "Can't reach the server. Check your connection and try again.",
  unknown: 'Something went wrong. Try again.',
}

interface ProblemDetails {
  code?: unknown
  detail?: unknown
  title?: unknown
}

function asProblem(body: unknown): ProblemDetails {
  return typeof body === 'object' && body !== null ? body : {}
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined
}

/** A failed API response (status >= 400) as a DataError. */
export function problemToDataError(status: number, body: unknown): DataError {
  const code = STATUS_CODES[status] ?? 'unknown'
  const problem = asProblem(body)
  const message =
    text(problem.detail) ?? text(problem.title) ?? FALLBACK_MESSAGES[code]
  return new DataError(code, message, {
    reason: text(problem.code),
    cause: body,
  })
}

/** A request that got no response (offline, DNS, CORS, aborted). */
export function networkError(cause: unknown): DataError {
  if (cause instanceof DataError) return cause
  return new DataError('network', FALLBACK_MESSAGES.network, { cause })
}

interface ApiResult<TData> {
  data?: TData
  error?: unknown
  response: Response
}

async function settle<TData>(
  call: Promise<ApiResult<TData>>,
): Promise<TData | undefined> {
  let result: ApiResult<TData>
  try {
    result = await call
  } catch (err) {
    throw networkError(err)
  }
  if (!result.response.ok) {
    throw problemToDataError(result.response.status, result.error)
  }
  return result.data
}

/** The body of a successful openapi-fetch call; throws DataError otherwise. */
export async function unwrap<TData>(
  call: Promise<ApiResult<TData>>,
): Promise<TData> {
  const data = await settle(call)
  if (data === undefined) {
    throw new DataError('unknown', FALLBACK_MESSAGES.unknown, {
      cause: 'The API sent an empty response where a body was expected.',
    })
  }
  return data
}

/** For calls answered with 204 (or a body the caller doesn't need). */
export async function unwrapVoid(
  call: Promise<ApiResult<unknown>>,
): Promise<void> {
  await settle(call)
}

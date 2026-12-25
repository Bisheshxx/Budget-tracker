import createClient from 'openapi-fetch'
import type { Client } from 'openapi-fetch'
import type { ApiSession } from './api-session'
import type { paths } from './schema'

// The typed HTTP client for the .NET API (ADR 0013), generated from its
// OpenAPI document (`pnpm api:types`). Every adapter in src/<feature>/
// goes through it. It adds the bearer token, and on a 401 refreshes once and
// retries, so adapters never deal with tokens.

export type ApiClient = Client<paths> & {
  /**
   * Options for a create: a fresh `Idempotency-Key` per logical create, so a
   * retried request (the 401-refresh retry, a flaky network) can't post twice.
   * The 401 retry re-sends the same Request, so it carries the same key.
   */
  idempotent: () => { headers: { 'Idempotency-Key': string } }
}

// The anonymous auth endpoints: never send a bearer token to them, and never
// treat their 401 (wrong password, used code) as an expired session. The
// session and the OAuth consent endpoints (`/v1/auth/oauth/*`) are the
// exceptions: they act for the signed-in user.
const ANONYMOUS_AUTH_PATH = /^\/v1\/auth\/(?!session$|oauth\/)/

function authorize(request: Request, token: string | null): Request {
  if (token) request.headers.set('Authorization', `Bearer ${token}`)
  return request
}

export function createApiClient(
  session: ApiSession,
  options: {
    /** The API's origin, without a trailing slash. */
    baseUrl: string
    /** Makes the Idempotency-Key of each create (Platform.randomUUID). */
    randomUUID: () => string
    /** Defaults to the global fetch, looked up per call (tests stub it). */
    fetch?: (request: Request) => Promise<Response>
  },
): ApiClient {
  const send =
    options.fetch ?? ((request: Request) => globalThis.fetch(request))

  async function authorizedFetch(request: Request): Promise<Response> {
    if (ANONYMOUS_AUTH_PATH.test(new URL(request.url).pathname)) {
      return send(request)
    }
    // Clone before sending: a body can only be read once, and the retry must
    // be the same request (same Idempotency-Key, same body).
    const retry = request.clone()
    const token = await session.bearer()
    const response = await send(authorize(request, token))
    if (response.status !== 401 || !token) return response

    const renewed = await session.renewAfter(token)
    if (!renewed) return response
    return send(authorize(retry, renewed))
  }

  const client = createClient<paths>({
    baseUrl: options.baseUrl,
    fetch: authorizedFetch,
  })
  return Object.assign(client, {
    idempotent: () => ({
      headers: { 'Idempotency-Key': options.randomUUID() },
    }),
  })
}

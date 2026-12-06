import { createFakeFetch } from './fake-fetch.ts'
import { createApiClient } from '#/data/api/api-client.ts'
import { ApiSession } from '#/data/api/api-session.ts'

// Wires an ApiSession and the typed client to a fake fetch, for the API
// adapter tests. `signIn()` starts a session so requests carry a bearer token.

export const API = 'http://api.test'

export function tokens(n = 1, overrides: Record<string, unknown> = {}) {
  return {
    accessToken: `access-${n}`,
    expiresIn: 900,
    refreshToken: `refresh-${n}`,
    user: { id: 'user-1', email: 'sam@example.com' },
    ...overrides,
  }
}

export function createTestApi() {
  const net = createFakeFetch()
  const session = new ApiSession({ baseUrl: API, fetch: net.fetch })
  const client = createApiClient(session, { baseUrl: API, fetch: net.fetch })
  return {
    net,
    session,
    client,
    signIn() {
      session.start(tokens())
    },
  }
}

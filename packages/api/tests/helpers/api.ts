import { createFakeFetch } from './fake-fetch.ts'
import { createApiClient } from '#/api/api-client.ts'
import { ApiSession } from '#/api/api-session.ts'
import { createTestPlatform } from './platform.ts'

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
  const platform = createTestPlatform()
  const session = new ApiSession({ baseUrl: API, platform, fetch: net.fetch })
  const client = createApiClient(session, {
    baseUrl: API,
    fetch: net.fetch,
    randomUUID: platform.randomUUID,
  })
  return {
    net,
    platform,
    session,
    client,
    signIn() {
      session.start(tokens())
    },
  }
}

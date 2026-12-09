// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API, createTestApi, tokens } from '../../helpers/api.ts'
import { unwrap } from '#/data/api/api-error.ts'

let api: ReturnType<typeof createTestApi>

beforeEach(() => {
  localStorage.clear()
  api = createTestApi()
})

afterEach(() => {
  api.session.clear()
})

const listHouseholds = () => unwrap(api.client.GET('/v1/households'))

describe('API client', () => {
  it('sends the access token as a bearer header', async () => {
    api.signIn()
    api.net.reply(200, [])

    await listHouseholds()

    expect(api.net.last.url.href).toBe(`${API}/v1/households`)
    expect(api.net.last.headers.get('Authorization')).toBe('Bearer access-1')
  })

  it('sends no token when signed out', async () => {
    api.net.reply(200, [])

    await listHouseholds()

    expect(api.net.last.headers.has('Authorization')).toBe(false)
  })

  it('never sends the token to the anonymous auth endpoints', async () => {
    api.signIn()
    api.net.fail(401, 'auth.invalid-credentials', 'Wrong email or password.')

    await expect(
      unwrap(
        api.client.POST('/v1/auth/login', {
          body: { email: 'a@b.co', password: 'nope-nope' },
        }),
      ),
    ).rejects.toMatchObject({
      code: 'unauthenticated',
      reason: 'auth.invalid-credentials',
    })

    expect(api.net.last.headers.has('Authorization')).toBe(false)
    // A wrong password is not an expired session: no refresh was attempted.
    expect(api.net.requests).toHaveLength(1)
    await expect(api.session.restore()).resolves.not.toBeNull()
  })

  it('sends the token to the OAuth consent endpoints, which act for the user', async () => {
    api.signIn()
    api.net.reply(200, {
      clientId: 'client-1',
      clientName: 'Claude',
      redirectUri: 'https://claude.ai/api/mcp/auth_callback',
      resource: 'https://api.example.com/mcp',
    })

    await unwrap(
      api.client.GET('/v1/auth/oauth/authorization', {
        params: { query: { client_id: 'client-1' } },
      }),
    )

    expect(api.net.last.headers.get('Authorization')).toBe('Bearer access-1')
  })

  it('refreshes first when the access token is about to expire', async () => {
    api.session.start(tokens(1, { expiresIn: 5 }))
    api.net.reply(200, tokens(2)).reply(200, [])

    await listHouseholds()

    expect(api.net.requests.map((r) => r.path)).toEqual([
      '/v1/auth/refresh',
      '/v1/households',
    ])
    expect(api.net.last.headers.get('Authorization')).toBe('Bearer access-2')
  })

  it('on a 401, refreshes once and retries the same request', async () => {
    api.signIn()
    api.net
      .fail(401, 'auth.unauthenticated')
      .reply(200, tokens(2))
      .reply(201, { id: 'h-1' })

    await unwrap(
      api.client.POST('/v1/households', {
        body: {
          name: 'Home',
          currency: 'AUD',
          periodStartDay: 1,
          timeZone: 'UTC',
        },
        headers: { 'Idempotency-Key': 'key-12345' },
      }),
    )

    const [first, refresh, retry] = api.net.requests
    expect(refresh.path).toBe('/v1/auth/refresh')
    expect(retry.headers.get('Authorization')).toBe('Bearer access-2')
    expect(retry.body).toEqual(first.body)
    expect(retry.headers.get('Idempotency-Key')).toBe('key-12345')
  })

  it('refreshes once for several requests rejected together', async () => {
    api.signIn()
    api.net
      .fail(401, 'auth.unauthenticated')
      .fail(401, 'auth.unauthenticated')
      .reply(200, tokens(2))
      .reply(200, [])
      .reply(200, [])

    await Promise.all([listHouseholds(), listHouseholds()])

    expect(
      api.net.requests.filter((r) => r.path === '/v1/auth/refresh'),
    ).toHaveLength(1)
  })

  it('signs out and reports `unauthenticated` when the refresh is rejected too', async () => {
    api.signIn()
    const listener = vi.fn()
    api.session.subscribe(listener)
    api.net.fail(401, 'auth.unauthenticated').fail(401, 'auth.refresh-invalid')

    await expect(listHouseholds()).rejects.toMatchObject({
      code: 'unauthenticated',
    })
    expect(listener).toHaveBeenCalledWith(null)
    expect(api.net.requests).toHaveLength(2)
  })

  it('reports `network` when the API is unreachable', async () => {
    api.net.disconnect()

    await expect(listHouseholds()).rejects.toMatchObject({ code: 'network' })
  })
})

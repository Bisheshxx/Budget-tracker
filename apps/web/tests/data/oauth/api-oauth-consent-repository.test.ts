// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createTestApi } from '../../helpers/api.ts'
import { ApiOAuthConsentRepository } from '#/data/oauth/api-oauth-consent-repository.ts'

const SEARCH =
  '?response_type=code&client_id=client-1' +
  '&redirect_uri=https%3A%2F%2Fclaude.ai%2Fapi%2Fmcp%2Fauth_callback' +
  '&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM' +
  '&code_challenge_method=S256&state=abc123' +
  '&resource=https%3A%2F%2Fapi.example.com%2Fmcp'

const DETAILS = {
  clientId: 'client-1',
  clientName: 'Claude',
  redirectUri: 'https://claude.ai/api/mcp/auth_callback',
  resource: 'https://api.example.com/mcp',
}

let api: ReturnType<typeof createTestApi>
let repo: ApiOAuthConsentRepository

beforeEach(() => {
  localStorage.clear()
  api = createTestApi()
  api.signIn()
  repo = new ApiOAuthConsentRepository(api.client)
})

afterEach(() => {
  api.session.clear()
})

describe('ApiOAuthConsentRepository', () => {
  it('relays the request parameters and returns who is asking', async () => {
    api.net.reply(200, DETAILS)

    await expect(repo.getAuthorization(SEARCH)).resolves.toEqual(DETAILS)

    expect(api.net.last).toMatchObject({
      method: 'GET',
      path: '/v1/auth/oauth/authorization',
      query: {
        response_type: 'code',
        client_id: 'client-1',
        redirect_uri: 'https://claude.ai/api/mcp/auth_callback',
        code_challenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
        code_challenge_method: 'S256',
        state: 'abc123',
        resource: 'https://api.example.com/mcp',
      },
    })
    // A parameter the request didn't carry is not invented.
    expect(api.net.last.query).not.toHaveProperty('scope')
    expect(api.net.last.headers.get('Authorization')).toBe('Bearer access-1')
  })

  it('accepts the query string without its leading "?"', async () => {
    api.net.reply(200, DETAILS)

    await repo.getAuthorization(SEARCH.slice(1))

    expect(api.net.last.query).toMatchObject({ client_id: 'client-1' })
  })

  it('sends the decision with the parameters camelCased, null when missing', async () => {
    const redirectTo =
      'https://claude.ai/api/mcp/auth_callback?code=c1&state=abc123'
    api.net.reply(200, { redirectTo })

    await expect(repo.decide(SEARCH, true)).resolves.toBe(redirectTo)

    expect(api.net.last).toMatchObject({
      method: 'POST',
      path: '/v1/auth/oauth/authorizations',
    })
    expect(api.net.last.body).toEqual({
      responseType: 'code',
      clientId: 'client-1',
      redirectUri: 'https://claude.ai/api/mcp/auth_callback',
      codeChallenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
      codeChallengeMethod: 'S256',
      state: 'abc123',
      scope: null,
      resource: 'https://api.example.com/mcp',
      approve: true,
    })
  })

  it('sends a denial', async () => {
    api.net.reply(200, { redirectTo: 'https://x.test/cb?error=access_denied' })

    await repo.decide(SEARCH, false)

    expect(api.net.last.body).toMatchObject({ approve: false })
  })

  it('turns a rejected request into an invalid DataError', async () => {
    api.net.fail(400, 'oauth.invalid-client', 'Unknown client.')

    await expect(repo.getAuthorization(SEARCH)).rejects.toMatchObject({
      name: 'DataError',
      code: 'invalid',
      reason: 'oauth.invalid-client',
    })
  })
})

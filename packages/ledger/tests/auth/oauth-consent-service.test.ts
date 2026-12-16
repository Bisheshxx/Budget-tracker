import { describe, expect, it, vi } from 'vitest'
import { OAuthConsentService } from '#/auth/oauth-consent-service.ts'

const SEARCH = '?response_type=code&client_id=client-1&state=abc123'

function makeRepo() {
  return {
    getAuthorization: vi.fn(async () => ({
      clientId: 'client-1',
      clientName: 'Claude',
      redirectUri: 'https://claude.ai/api/mcp/auth_callback',
      resource: 'https://api.example.com/mcp',
    })),
    decide: vi.fn(async () => 'https://claude.ai/api/mcp/auth_callback?code=c'),
  }
}

describe('OAuthConsentService', () => {
  it('passes the opaque request through to read who is asking', async () => {
    const repo = makeRepo()
    const service = new OAuthConsentService(repo)

    const details = await service.getAuthorization(SEARCH)

    expect(repo.getAuthorization).toHaveBeenCalledWith(SEARCH)
    expect(details.clientName).toBe('Claude')
  })

  it.each([true, false])(
    'returns the redirect the API builds for approve=%s',
    async (approve) => {
      const repo = makeRepo()
      const service = new OAuthConsentService(repo)

      await expect(service.decide(SEARCH, approve)).resolves.toMatch(
        /^https:\/\/claude\.ai\//,
      )
      expect(repo.decide).toHaveBeenCalledWith(SEARCH, approve)
    },
  )
})

import { unwrap } from '../api/api-error'
import type { ApiClient } from '../api/api-client'
import type { IOAuthConsentRepository } from './IOAuthConsentRepository'
import type { OAuthAuthorizationDetails } from '#/features/auth/types/oauth-consent.type'

// IOAuthConsentRepository against the .NET API's consent endpoints (API
// endpoints.md §14–15). Both need the app's own bearer token, which the client
// adds. The parameters are read as-is and never validated here: the API
// validates them on both calls.

// The authorization request's parameters, by their OAuth (query) names.
const PARAMS = [
  'response_type',
  'client_id',
  'redirect_uri',
  'code_challenge',
  'code_challenge_method',
  'state',
  'scope',
  'resource',
] as const

type Param = (typeof PARAMS)[number]

function readParams(search: string): Record<Param, string | null> {
  const query = new URLSearchParams(search)
  return Object.fromEntries(
    PARAMS.map((name) => [name, query.get(name)]),
  ) as Record<Param, string | null>
}

export class ApiOAuthConsentRepository implements IOAuthConsentRepository {
  constructor(private readonly client: ApiClient) {}

  async getAuthorization(search: string): Promise<OAuthAuthorizationDetails> {
    // Only the parameters that are present, so a missing one stays missing.
    const query = Object.fromEntries(
      Object.entries(readParams(search)).filter(([, value]) => value !== null),
    ) as Partial<Record<Param, string>>
    const details = await unwrap(
      this.client.GET('/v1/auth/oauth/authorization', { params: { query } }),
    )
    return {
      clientId: details.clientId,
      clientName: details.clientName,
      redirectUri: details.redirectUri,
      resource: details.resource,
    }
  }

  async decide(search: string, approve: boolean): Promise<string> {
    const p = readParams(search)
    const { redirectTo } = await unwrap(
      this.client.POST('/v1/auth/oauth/authorizations', {
        body: {
          responseType: p.response_type,
          clientId: p.client_id,
          redirectUri: p.redirect_uri,
          codeChallenge: p.code_challenge,
          codeChallengeMethod: p.code_challenge_method,
          state: p.state,
          scope: p.scope,
          resource: p.resource,
          approve,
        },
      }),
    )
    return redirectTo
  }
}

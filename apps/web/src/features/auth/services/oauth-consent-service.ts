import type { IOAuthConsentRepository } from '@budget/api/oauth/IOAuthConsentRepository'
import type { OAuthAuthorizationDetails } from '@budget/domain/types/oauth-consent.type'

// The consent step of the API's OAuth server, for a client such as Claude
// connecting over MCP. Deliberately thin: the authorization request's query
// string is opaque to the app and the API validates it, so there are no rules
// to hold here. See docs/adr/0014.
export class OAuthConsentService {
  constructor(private readonly repo: IOAuthConsentRepository) {}

  getAuthorization(search: string): Promise<OAuthAuthorizationDetails> {
    return this.repo.getAuthorization(search)
  }

  /** The URL to send the browser to next, built by the API. */
  decide(search: string, approve: boolean): Promise<string> {
    return this.repo.decide(search, approve)
  }
}

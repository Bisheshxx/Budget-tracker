import type { OAuthAuthorizationDetails } from '#/features/auth/types/oauth-consent.type'

// The OAuth consent port: the one screen of the API's OAuth server (so Claude
// can connect over MCP) lives in the frontend. The authorization request's
// query string is opaque here: it is passed back to the API, which validates
// it, and never built or edited. See docs/adr/0014.
export interface IOAuthConsentRepository {
  /** `search` is the consent page's query string, unchanged (with or without the leading "?"). */
  getAuthorization: (search: string) => Promise<OAuthAuthorizationDetails>
  /**
   * Approve or deny. Returns the URL to navigate to: the client's redirect
   * with a code, or with `error=access_denied`. Built by the API, never here.
   */
  decide: (search: string, approve: boolean) => Promise<string>
}

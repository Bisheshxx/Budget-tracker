// What the consent page shows about an OAuth client (e.g. Claude over MCP)
// asking to act for the signed-in user. The persistence port that returns it
// lives in @budget/api/oauth/IOAuthConsentRepository. See docs/adr/0004.
export interface OAuthAuthorizationDetails {
  clientId: string
  /** The name the client registered with; null when it gave none. */
  clientName: string | null
  /** Where the browser goes after the decision. Shown so a user can spot an unexpected app. */
  redirectUri: string
  resource: string
}

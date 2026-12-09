# MCP and OAuth so Claude can use the app

## Status

accepted (2026-12-09). Builds on [ADR 0013](./0013-first-party-dotnet-backend.md). The API side is in `../Budget-tracker-api` (commit `e21adb0`, `docs/endpoints.md` §14–15); this ADR records it and the frontend's part.

## Context

We want Claude to read a user's households and categories and record transactions for them. Claude connects to tools over MCP, and a remote MCP server that acts for a user must run a standard OAuth 2.1 sign-in (dynamic client registration, PKCE, resource indicators). The app's own auth (ADR 0013) is bearer tokens with no cookies and no server-rendered pages, so there was no existing OAuth server and no page to put a consent screen on.

## Decision

- **MCP lives inside the API**, at `/mcp`, reusing its application layer and Household authorization. No separate service.
- **The API is a hand-rolled OAuth 2.1 authorization server** (`/oauth/register`, `/oauth/authorize`, `/oauth/token`, the `.well-known` metadata). It renders no pages and sets no cookies, so it cannot know who is signed in at `/oauth/authorize`: it redirects the browser to the frontend's `/oauth/consent` with the same query string.
- **The consent screen is in the frontend** (`src/routes/oauth.consent.tsx`, `OAuthConsent`). Signed in with the app's normal session, it fetches who is asking (`GET /v1/auth/oauth/authorization`) and posts the user's Allow or Deny (`POST /v1/auth/oauth/authorizations`). Both calls carry the app's bearer token, so the API client no longer treats `/v1/auth/oauth/*` as anonymous.
- **The query string is opaque to the frontend.** It is relayed to the API byte for byte, never built, edited or validated here; the API validates it on both calls. Because the router rewrites search strings into its own canonical form, the page reads `window.location.search` on its first render, and the post-login return is a full-page load rather than a router navigation.
- **The browser goes only to the `redirectTo` the API returns**, never to the query's `redirect_uri`, and never on an error (a tampered or expired link shows "invalid or expired" and stays put). There is no auto-approve: the user clicks Allow every time.
- **Signed-out visitors don't lose the request.** It is parked in `sessionStorage` (this tab only, dropped after 10 minutes, because the request's `state` and PKCE challenge go stale), and `_authed` sends the user back once they are signed in, by email or Google. Only the query string is stored; it holds no secrets.
- **Ports:** a separate `IOAuthConsentRepository` in `src/data/oauth/`, with an API implementation only. The Supabase data source rejects both calls, since it is being removed.

## Consequences

- Claude (and any MCP client that registers) can connect with nothing installed beyond the app.
- Disconnecting an app needs a token-revocation endpoint the API does not have yet, so there is no "Connected apps" list in Settings.
- Consent is required per request; there is no remembered grant.

# Frontend handoff: OAuth consent page for Claude (MCP)

For the frontend repo (`../Budget-tracker`). Self-contained: everything needed to build and test the page is here. The API side is done and tested (commit `e21adb0`, `docs/endpoints.md` sections 14 and 15).

## Why

The API now exposes an MCP endpoint (`/mcp`) so Claude can read households and categories and record transactions for a user. To connect, Claude runs a standard OAuth 2.1 sign-in. The API is the authorization server but renders no pages and sets no cookies, so **the one screen in that flow, "sign in and allow Claude", lives in the frontend**. Without it, the flow stops at a 404 on the frontend.

Nothing else in the frontend changes: login, refresh, Google sign-in and every existing page stay as they are.

## The flow (the frontend's part is steps 3 to 6)

```
1. Claude          -> GET  {api}/oauth/authorize?response_type=code&client_id=...&redirect_uri=...
                                                &code_challenge=...&code_challenge_method=S256&state=...&resource=...
2. API             -> 302  {frontend}/oauth/consent?<exactly the same query string>
3. Consent page    -> if signed out: park the query string, go to /login (email or Google), come back
4. Consent page    -> GET  {api}/v1/auth/oauth/authorization?<same query string>      (Bearer: app token)
                      <- { clientId, clientName, redirectUri, resource }
5. User clicks Allow or Deny
6. Consent page    -> POST {api}/v1/auth/oauth/authorizations  { ...params, approve }  (Bearer: app token)
                      <- { redirectTo }
                      window.location.assign(redirectTo)
7. Claude          -> POST {api}/oauth/token  (exchanges the code; the frontend is not involved)
```

The query string is **opaque** to the frontend: read it, send it back, never build or edit OAuth parameters yourself.

## What to build

### 1. Route `/oauth/consent`

File: `src/routes/oauth.consent.tsx`. Put it **outside `_authed`**, the same way as `src/routes/join.$token.tsx`, so a signed-out visitor does not lose the URL.

States:

| State                             | What the page does                                                                                         |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Auth still loading                | Render nothing or a skeleton.                                                                              |
| Signed out                        | `writePendingOAuth(location.search)`, then `navigate({ to: '/login', replace: true })`.                    |
| Signed in, loading details        | Call step 4. Show a skeleton.                                                                              |
| Details loaded                    | Show the consent card (below).                                                                             |
| Details failed (any problem+json) | Show "This sign-in link is invalid or has expired. Start again from Claude." **Do not redirect anywhere.** |
| Decision sent                     | Disable both buttons, then `window.location.assign(redirectTo)`.                                           |
| Decision failed                   | Same message as "details failed". No redirect.                                                             |

Onboarding is **not** required for this page (every account already has its Personal household). If you prefer to require it, treat it like the invite flow: park first, then onboarding, then back.

### 2. The consent card

Suggested copy (adjust to the design system):

> **{clientName ?? "An app"}** wants to access your Budget Tracker
>
> It will be able to:
>
> - see your households and their categories
> - add transactions as you
>
> Signed in as **{session.user.email}**. Not you? _Switch account_ (sign out, keeping the parked request, then back to /login)
>
> [ Deny ] [ Allow ]

Also show the host of `redirectUri` in small text (for example "You will be returned to claude.ai"), so a user can spot an unexpected app.

### 3. Coming back after login (`src/routes/_authed.tsx`)

Reuse the pending-invite pattern from `src/features/households/utils/invite.util.ts`. Add `src/features/auth/utils/pending-oauth.util.ts` (or similar):

```ts
// An OAuth request a signed-out visitor arrived with. Parked for this tab only and
// briefly: the request's state and PKCE challenge go stale, unlike an invite.
const KEY = 'budget:pending-oauth'
const MAX_AGE_MS = 10 * 60 * 1000

export function writePendingOAuth(search: string): void {
  try {
    window.sessionStorage.setItem(
      KEY,
      JSON.stringify({ search, at: Date.now() }),
    )
  } catch {
    // Storage unavailable: the user starts again from Claude.
  }
}

export function readPendingOAuth(): string | null {
  try {
    const raw = window.sessionStorage.getItem(KEY)
    if (!raw) return null
    const { search, at } = JSON.parse(raw) as { search: string; at: number }
    if (Date.now() - at > MAX_AGE_MS) {
      window.sessionStorage.removeItem(KEY)
      return null
    }
    return search
  } catch {
    return null
  }
}

export function clearPendingOAuth(): void {
  try {
    window.sessionStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}
```

In `_authed.tsx`, next to the `readPendingInvite()` check, send the user back:

```ts
const pendingOAuth = readPendingOAuth()
if (pendingOAuth) {
  navigate({ href: `/oauth/consent${pendingOAuth}`, replace: true })
  return
}
```

The consent page calls `clearPendingOAuth()` once it is showing for a signed-in user. This covers Google sign-in too: Google returns through `auth/callback`, then into `_authed`.

### 4. Data layer

Following ADR 0004 (ports in `src/data`): add a small port, `src/data/oauth/IOAuthConsentRepository.ts`, with an API implementation only (Supabase has no equivalent and is being dropped). Alternatively, add the two methods to `IAuthRepository`.

```ts
export interface OAuthAuthorizationDetails {
  clientId: string
  clientName: string | null
  redirectUri: string
  resource: string
}

export interface IOAuthConsentRepository {
  /** `search` is the consent page's query string, unchanged (with or without the leading "?"). */
  getAuthorization(search: string): Promise<OAuthAuthorizationDetails>
  /** Returns the URL to navigate to: the client's redirect with a code, or with error=access_denied. */
  decide(search: string, approve: boolean): Promise<string>
}
```

`decide` turns the query string into the JSON body below. Read the parameters with `URLSearchParams`; do not validate them, because the API does.

Then regenerate `src/data/api/schema.d.ts` from `{api}/openapi/v1.json` so both endpoints are typed.

## API contract

Both endpoints need the app's own access token (`Authorization: Bearer <accessToken>`), the same one every other `/v1` call uses. They are rate-limited per IP like the other `/v1/auth/*` endpoints.

### `GET /v1/auth/oauth/authorization?<query>`

Pass the consent page's query string through unchanged.

`200`:

```json
{
  "clientId": "Xb3k9...",
  "clientName": "Claude",
  "redirectUri": "https://claude.ai/api/mcp/auth_callback",
  "resource": "https://api.example.com/mcp"
}
```

### `POST /v1/auth/oauth/authorizations`

Body: the query parameters camelCased, plus the decision.

```json
{
  "responseType": "code",
  "clientId": "Xb3k9...",
  "redirectUri": "https://claude.ai/api/mcp/auth_callback",
  "codeChallenge": "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
  "codeChallengeMethod": "S256",
  "state": "abc123",
  "scope": null,
  "resource": "https://api.example.com/mcp",
  "approve": true
}
```

Mapping from the query string: `response_type` to `responseType`, `client_id` to `clientId`, `redirect_uri` to `redirectUri`, `code_challenge` to `codeChallenge`, `code_challenge_method` to `codeChallengeMethod`; `state`, `scope` and `resource` keep their names. Send `null` for a parameter that is missing.

`200` (`Cache-Control: no-store`):

```json
{
  "redirectTo": "https://claude.ai/api/mcp/auth_callback?code=...&state=abc123&iss=https%3A%2F%2Fapi.example.com"
}
```

On deny, `redirectTo` carries `error=access_denied` instead of `code`. Either way, navigate to it.

### Errors (both endpoints)

`application/problem+json` with the usual `code`, all `400`, so the existing mapping already yields the `invalid` DataError:

| `code`                            | Meaning                                      | UI                        |
| --------------------------------- | -------------------------------------------- | ------------------------- |
| `oauth.invalid-client`            | Unknown client id                            | "Invalid or expired link" |
| `oauth.invalid-redirect-uri`      | Redirect not registered for that client      | same                      |
| `oauth.unsupported-response-type` | Not `response_type=code`                     | same                      |
| `oauth.invalid-request`           | PKCE missing or wrong, `state` too long      | same                      |
| `oauth.invalid-target`            | `resource` is not this server's MCP endpoint | same                      |

A `401` means the app session ended: the usual refresh and login handling applies, and the parked request brings the user back.

## Rules (security)

- Navigate **only** to `redirectTo` from the API. Never to `redirect_uri` from the query string, and never on an error.
- Never put the user's tokens in a URL or in storage beyond what the app already does. The parked value is only the OAuth query string (no secrets: the PKCE challenge is a hash).
- Do not auto-approve. The user must click Allow every time a client asks.

## Local testing

1. API: `docker compose up -d db`, then `dotnet run --project src/BudgetTracker.Api --launch-profile http` (http://localhost:5222). `App:FrontendBaseUrl` is `http://localhost:3000` in Development.
2. Frontend on http://localhost:3000.
3. Register a test client and open the authorize URL:

   ```bash
   curl -s -X POST http://localhost:5222/oauth/register \
     -H 'Content-Type: application/json' \
     -d '{"redirect_uris":["http://localhost:4567/callback"],"client_name":"Test client"}'
   # use the returned client_id below; the challenge is the RFC 7636 example (verifier: dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk)
   open "http://localhost:5222/oauth/authorize?response_type=code&client_id=<client_id>&redirect_uri=http%3A%2F%2Flocalhost%3A4567%2Fcallback&code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256&state=test123&resource=http%3A%2F%2Flocalhost%3A5222%2Fmcp"
   ```

4. Expect the consent page. Allow sends the browser to `http://localhost:4567/callback?code=...&state=test123&iss=...` (nothing listens there; the URL is what matters). Deny sends it there with `error=access_denied`.
5. Optional: exchange the code within 60 seconds:

   ```bash
   curl -s -X POST http://localhost:5222/oauth/token \
     -d grant_type=authorization_code -d client_id=<client_id> -d code=<code> \
     -d redirect_uri=http://localhost:4567/callback \
     -d code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
   ```

6. End to end with Claude Code: `claude mcp add --transport http budget http://localhost:5222/mcp`, then `/mcp` in Claude Code to authenticate. It opens the browser on the consent page.

## Done when

- [ ] Signed in: Allow lands on the client's redirect with `code` and the original `state`; Deny lands there with `error=access_denied`.
- [ ] Signed out: login (email and Google) returns to the consent page with the request intact, then works as above.
- [ ] A tampered link (wrong `client_id` or `redirect_uri`) shows the invalid-link message and never redirects.
- [ ] A request parked more than 10 minutes ago is dropped (the user lands on the dashboard as usual).
- [ ] `schema.d.ts` regenerated; types for both endpoints used.
- [ ] Tests for the page states and the pending-request helper, in the style of the invite tests.
- [ ] ADR `docs/adr/0014-mcp-and-oauth-for-claude.md` (MCP inside the API, hand-rolled OAuth server, consent page in the frontend), and the two consent endpoints added to `docs/backend-handoff.md`.

## Not in scope

- A "Connected apps" list in Settings to disconnect Claude. It needs a revocation endpoint the API does not have yet (in the API's `docs/TODO.md`).
- Any change to login, refresh, logout or Google sign-in.

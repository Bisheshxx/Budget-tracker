# Backend handoff: the frontend on the .NET API

Rewritten 2026-12-06, when the first-party API in the sibling repo `../Budget-tracker-api/` was finished. The original handoff (2026-11-17) asked for that API; it is in git history. This file now records how the frontend uses the API. It changes in the same commit as the ports it describes.

**Where things are defined:**

| What                                                                 | Where                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every endpoint, its permission, request/response and error codes     | [`../Budget-tracker-api/docs/endpoints.md`](../../Budget-tracker-api/docs/endpoints.md) (§2–9), and the live contract at `http://localhost:5222/openapi/v1.json` (browse it at `/scalar`)                                                                                                                                              |
| Error-code registry (dotted `code` → HTTP status → `DataError.code`) | `endpoints.md` §11                                                                                                                                                                                                                                                                                                                     |
| Realtime events                                                      | `endpoints.md` §12                                                                                                                                                                                                                                                                                                                     |
| Generated wire types                                                 | `src/data/api/schema.d.ts`, from `pnpm api:types` (never edit by hand)                                                                                                                                                                                                                                                                 |
| What the app asks of the backend                                     | the ports in `src/data/**/I*Repository.ts` and the domain types they import                                                                                                                                                                                                                                                            |
| Why                                                                  | [ADR 0013](./adr/0013-first-party-dotnet-backend.md) (the backend), [ADR 0011](./adr/0011-data-source-factory-and-error-contract.md) (swap point, `DataError`), [ADR 0012](./adr/0012-households-shared-ledgers.md) (households), [ADR 0010](./adr/0010-recurring-transactions-auto-posting.md) (recurring), `CONTEXT.md` (vocabulary) |

If a port and `endpoints.md` disagree, raise it before changing either. The frontend repo owns the contract, and both files change together.

## 1. Running it

From `../Budget-tracker-api`: `docker compose up -d db`, then `dotnet run --project src/BudgetTracker.Api --launch-profile http`. The API listens on `http://localhost:5222`. Its CORS allow-list is `http://localhost:3000`, which is `pnpm dev`'s port, so don't change the port without changing the API's `Cors:AllowedOrigins`.

After any API change, run `pnpm api:types` and commit the regenerated `schema.d.ts` alongside the adapter change it forces.

## 2. Rules the frontend designs around

1. **Identity comes from the token.** No request body carries a user or profile id, so no port takes one. The author of a row (`createdBy`, `updatedBy`) is stamped by the server.
2. **Household scope is in the path** for lists and creates (`/v1/households/{householdId}/…`). Operations on one row use the row's id (`/v1/transactions/{id}`), and the server works out its household. A household you aren't in gives 403 `household.not-a-member`; a row you can't see gives 404.
3. **Wire format:** JSON in camelCase, GUID string ids, money as integer cents (`amountCents`), dates as `YYYY-MM-DD`, moments as UTC ISO-8601, enums in kebab-case (`"nth-weekday"`). The OpenAPI types show integers as `number | string` (an ASP.NET quirk: it _accepts_ numeric strings), but the API always _sends_ numbers. The adapter narrows them to `number`.
4. **Paging:** `?limit=` (1–200) and an opaque `?cursor=`. Responses are `{ items, nextCursor }`, and `nextCursor: null` means the last page. The ports return the same shape and never look inside a cursor. Unpaged lists are plain arrays capped at 5,000 rows.
5. **Idempotency:** creates accept an optional `Idempotency-Key` header (8–64 chars). The adapter sends a fresh UUID for each logical create, so a retried request can't post twice.
6. **Optimistic concurrency:** a transaction update sends the `version` it was read at. A stale version gives 409 `transaction.stale-version`.
7. **"Today"** comes from the Household's IANA time zone (`useLedger().today`). The server uses the same zone for recurring posts.

## 3. Errors

The API answers failures with RFC 9457 `application/problem+json`: `{ type, title, status, code, detail, instance, traceId, errors? }`. The adapter turns every failure into a `DataError` and nothing else (ADR 0011):

| HTTP          | `DataError.code`  |
| ------------- | ----------------- |
| 400, 422      | `invalid`         |
| 401           | `unauthenticated` |
| 403           | `forbidden`       |
| 404           | `not-found`       |
| 409           | `conflict`        |
| 429           | `rate-limited`    |
| no response   | `network`         |
| anything else | `unknown`         |

- `DataError.message` is the problem's `detail`, which is written for users and shown unchanged.
- `DataError.reason` is the dotted `code` (for example `auth.email-unconfirmed`, `transaction.stale-version`, `category.name-taken`). UI may branch on it for specific copy or flows; the full list is `endpoints.md` §11.
- Validation failures also carry `errors: { field: [messages] }`. Forms can map these onto fields; otherwise the `detail` is enough.

## 4. Auth

No cookies, ever. Both tokens travel in JSON bodies and the `Authorization: Bearer` header.

- **Tokens:** login, refresh, confirm-email and the Google exchange all return `{ accessToken, expiresIn, refreshToken, user: { id, email } }`. The access token (about 15 minutes) lives **in memory only**. The refresh token lives in **`localStorage`** so a reload keeps the session.
- **Refresh:** refresh shortly before `expiresIn` runs out, and at most once at a time (a single in-flight promise shared by every caller). Refresh tokens rotate and are single use, and a reused one ends the whole session family, so two tabs or two concurrent requests must never refresh with the same token. On a 401 from a normal call, refresh once and retry; if that fails, clear the session and emit "signed out".
- **After a reload** there is no access token, so the client calls `POST /v1/auth/refresh` with the stored refresh token first. `GET /v1/auth/session` only confirms a token it already has.
- **`onAuthStateChange`** is our own event emitter, fired on sign-in, sign-out, and refresh failure.
- **SSR renders no per-user data.** Tokens exist only in the browser, and nothing on the server keeps them in module state.

| Flow                    | Calls                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sign up                 | `POST /v1/auth/register { email, password, timeZone }` → `202 { confirmationRequired: true }`, no tokens. Show "check your email". Passwords need at least 8 characters. `timeZone` is the browser's IANA zone, used for the Personal household.                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Confirm email           | Emailed link → `/confirm-email?userId=…&token=…`. The page POSTs `{ userId, token }` to `/v1/auth/confirm-email` and gets tokens back (the user is signed in).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Resend confirmation     | `POST /v1/auth/resend-confirmation { email }` → always 204.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Sign in                 | `POST /v1/auth/login { email, password }`. `auth.email-unconfirmed` (403) means show "check your email" with a resend option. `auth.locked-out` (429) means wait.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Forgot / reset password | `POST /v1/auth/forgot-password { email }` → always 204. Emailed link → `/reset-password?userId=…&token=…`, and the page POSTs `{ userId, token, newPassword }` to `/v1/auth/reset-password` → 204 and every session is revoked. Then sign in.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Google                  | A **full-page navigation** (not `fetch`) to `/v1/auth/google/start?redirectTo=<origin>/auth/callback&timeZone=<zone>`. Google returns the browser to `/auth/callback?code=…` or `?error=auth.external-login-failed`. The callback page removes the code from the URL (`history.replaceState`), then POSTs `{ code }` to `/v1/auth/exchange` within 60 seconds. The code is single use, so guard against StrictMode running the effect twice.                                                                                                                                                                                                                                  |
| Sign out                | `POST /v1/auth/logout { refreshToken }` → always 204, safe to retry. Clear local tokens whether or not it succeeds.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| OAuth consent (Claude)  | The API's `/oauth/authorize` redirects to `/oauth/consent?<query>`. With the app's bearer token, the page calls `GET /v1/auth/oauth/authorization?<same query>` → `{ clientId, clientName, redirectUri, resource }`, then on Allow/Deny `POST /v1/auth/oauth/authorizations { responseType, clientId, redirectUri, codeChallenge, codeChallengeMethod, state, scope, resource, approve }` (query names camelCased, `null` when missing) → `{ redirectTo }`, and navigates there. Errors are `400` `oauth.*` (invalid-client, invalid-redirect-uri, unsupported-response-type, invalid-request, invalid-target): show "invalid or expired link", never redirect. See ADR 0014. |

## 5. Recurring

The server owns auto-posting (ADR 0010 as amended by 0013): an hourly worker per household in that household's zone, plus an inline reconcile when a template is created or edited. The client only reads and acts:

- **Undo** a posted entry → `undoOccurrence(occurrenceId)` deletes the transaction and marks the occurrence skipped in one transaction. It needs the delete permission on that entry, and auto-posted entries have no author. So only the Admin, or a Contributor when "contributors can delete others' entries" is on, may undo; hide Undo for everyone else.
- **Skip** an upcoming date → `skipUpcoming(recurringId, occurrenceDate)`.
- `POST /v1/households/{id}/recurring/reconcile` exists for repair and tests. The app never calls it.

## 6. Realtime

`GET /v1/households/{householdId}/events` is Server-Sent Events, read with `fetch` streaming (`@microsoft/fetch-event-source`) and the bearer token, because `EventSource` can't send headers and there are no cookies. Events are `ready`, `heartbeat` (after 25 s of quiet) and `household.changed { householdId, resources }`, where `resources` is a subset of `transactions`, `categories`, `recurring`, `members` and `settings`. The payload is only a hint: the client invalidates the matching queries through `#/shared/lib/query-keys` and refetches. Reconnect when the access token is refreshed and when the active household changes.

## 7. Goals (API built 2026-12-12; frontend built 2026-12-13)

The contract is [`endpoints.md` §16](../../Budget-tracker-api/docs/endpoints.md); the reasons are in [ADR 0015](./adr/0015-goals.md); the words (Goal, Goal Window, Reward) are in `CONTEXT.md`. Goals belong to the **user**, not the active household. They always measure the Personal household, so goal screens ignore the household picker. Plain UI for now; the visual design comes later. The full build brief, with request and response examples, is [`frontend-goals.md`](./frontend-goals.md) (a copy of the API repo's).

- **Port:** `IGoalRepository` in `src/data/goals/` (`listCurrent`, `listPage`, `create`, `update`, `remove`, `listPendingCelebrations`, `markCelebrated`), a feature module `src/features/goals/`. Amounts show in the goal's `currency`.
- **Goals screen:** the three current windows from `listCurrent` (monthly, half-yearly, yearly). Each shows its goal (limit, spent, Reward, what's left before the Reward is out of reach) or a "Set a goal" form. Past goals come from `listPage` with their status (`met` / `missed`). Edit and delete are always allowed.
- **Repeat last goal:** when a window has no goal, offer to prefill the form from the most recent goal of the same cadence. Client-side only.
- **Fit warning (client-side, never blocks):** before saving, compare the limits against the other current goals: monthly × 6 > half-yearly, half-yearly × 2 > yearly, monthly × 12 > yearly. If any is true, show a warning ("Your monthly goals add up to more than your yearly one") with **Save anyway** and **Change**. The server doesn't check this, on purpose.
- **Congratulation dialog:** on app load (in the `_authed` layout, once the user is onboarded), call `listPendingCelebrations`. If it returns goals, show **one** dialog listing all of them (the monthly, half-yearly and yearly windows can end together), e.g. "You met your goal 🎉 You kept spending under $600 with $20 to spare for Beer." Closing it calls `markCelebrated(ids)`, so it never shows again on any device. The dialog creates nothing by itself.
- **Add reward expense:** a button in the dialog, and on every `met` goal in the goals screen. It opens the normal add-transaction form prefilled with the Personal household, today, `rewardCents` and `rewardName` as the note, and the category left for the user to pick. The user saves it. It's an ordinary expense, not linked to the goal, and nothing tracks whether it was used.
- **Missed goals:** no dialog and no message, only the `missed` status in the list.
- **Settings:** a "Email me when I meet a goal" switch bound to `goalEmailsEnabled` on the profile (off by default; send it as the optional field on `PATCH /v1/profile`).
- **Refresh:** there is no realtime event for goals. Invalidate the goals queries whenever transactions in the Personal household change.

## 8. Decisions log

- 2026-11-17: backend in .NET in a sibling repo; auth with ASP.NET Core Identity; no cookies; recurring auto-posting server-owned.
- 2026-12-06: API finished and approved (`endpoints.md` status). Supabase is dropped completely. The API uses a **new Postgres and no data is migrated**: everyone starts fresh. See ADR 0013.
- 2026-12-09: Claude connects over MCP through the API's own OAuth 2.1 server; the consent page is in the frontend. See ADR 0014.
- 2026-12-12: Goals (monthly, half-yearly, yearly spending limits with a Reward), user-owned, measured on the Personal household, judged live and trusted to the user; congratulation dialog and opt-in email. See ADR 0015. API built; frontend built 2026-12-13.
- Deferred: dual entry (an additive `POST /v1/transactions` with `householdIds[]`; nothing in v1 changes for it), private entries, an audit log.

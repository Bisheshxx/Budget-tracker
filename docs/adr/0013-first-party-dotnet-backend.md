# First-party .NET backend with ASP.NET Core Identity

## Status

accepted (2026-12-06). Supersedes the "households are built on Supabase" note in [ADR 0012](./0012-households-shared-ledgers.md) and the Edge Function / client-reconcile parts of [ADR 0010](./0010-recurring-transactions-auto-posting.md). Supabase is dropped completely.

## Context

The app ran on Supabase: Postgres with row-level security, RPC functions, Supabase Auth, an Edge Function on a daily cron for recurring auto-posting, and supabase-js in the browser. [ADR 0001](./0001-client-side-swappable-repositories.md) and [ADR 0011](./0011-data-source-factory-and-error-contract.md) kept that behind repository ports and one swap point so it could be replaced.

Several things pushed us off it:

- Households ([ADR 0012](./0012-households-shared-ledgers.md)) made authorization the hardest part of the app, and it lived in SQL policies and `security definer` functions that are hard to test and reason about.
- Recurring auto-posting was split between the client (`reconcileDue` on dashboard load) and a daily cron with one global "today", which is wrong for most time zones.
- A native app is planned. It needs standard bearer tokens and an API that is not shaped like a database.

The first-party backend now exists in the sibling repo `../Budget-tracker-api`, with every endpoint built and tested.

## Decision

- **Backend:** an ASP.NET Core API (`../Budget-tracker-api`), versioned under `/v1`, publishing OpenAPI 3.1 at `/openapi/v1.json`. The endpoint reference, rules and error registry live in that repo's `docs/endpoints.md`. The frontend's types are generated from the OpenAPI document (`pnpm api:types` → `src/data/api/schema.d.ts`), never hand-copied.
- **Database:** a new PostgreSQL that the API owns through EF Core migrations. **No data is migrated from Supabase; everyone starts fresh.** So no bcrypt rehashing, no import of `auth.users`, and no backfilled Personal households with a null time zone.
- **Identity:** ASP.NET Core Identity owns users, password hashing, lockout, email confirmation, password reset and the Google external login. Registration creates the user, profile, Personal household and Admin membership in one transaction.
- **Tokens, no cookies:** the API issues a short-lived JWT access token (about 15 minutes; claims `sub`, `email`, `jti`, `exp`) and an opaque, rotating refresh token (stored hashed, single use, the whole family revoked on reuse, 60-day absolute cap). Both travel only in JSON bodies and the `Authorization: Bearer` header. The API never sets or reads an auth cookie, so there is no CSRF handling and CORS has no credentials.
  - The browser keeps the access token **in memory** and the refresh token in **`localStorage`**, refreshing shortly before expiry. This is the known trade-off of avoiding cookies (script-readable storage is exposed to XSS). We compensate with short access tokens, rotation with reuse detection, server-side revocation on logout, and no untrusted HTML.
  - **SSR renders no per-user data.** The session lives in the browser; authenticated routes load their data client-side. Server-side code never holds user tokens in module state.
- **Email flows:** email confirmation is required in v1 (sign-up returns no tokens). Confirmation and reset links point at the frontend (`/confirm-email`, `/reset-password` with `userId` and `token` in the query), and the page POSTs them back. These are the only tokens that ever appear in a URL.
- **Google sign-in:** the browser navigates (not `fetch`) to `/v1/auth/google/start?redirectTo=<origin>/auth/callback&timeZone=<zone>`. The API completes OAuth with Google and redirects back with a 60-second, single-use `code`, which the callback page exchanges at `POST /v1/auth/exchange` for the same token response as login.
- **Authorization** is by Household membership, enforced in one place in the API (not per endpoint). The actor is always the token's `sub`; any user id in a request body is ignored, so the ports no longer take one.
- **Recurring auto-posting is server-owned:** an hourly background worker reconciles each household using that household's own time zone, and creating or editing a template reconciles that household inline. The client never triggers it. `reconcileDue`, `useAutoReconcile`, `createForRecurringOccurrence` and `recordConfirmed` are removed.
- **Errors:** the API returns RFC 9457 `application/problem+json` with a stable dotted `code` and a user-readable `detail`. The adapter derives `DataError.code` from the HTTP status (unchanged from ADR 0011) and keeps the dotted code as `DataError.reason` for finer branching (for example `auth.email-unconfirmed`, `transaction.stale-version`). `detail` is shown to the user unchanged.
- **Realtime:** Server-Sent Events at `GET /v1/households/{id}/events`, read with `fetch` streaming because `EventSource` cannot send a bearer header. `household.changed { householdId, resources }` is a hint only; the client maps it to query invalidation through the query-key factory.
- **Wire conventions:** JSON in camelCase, GUID ids, integer cents, `YYYY-MM-DD` dates, UTC ISO-8601 moments, kebab-case enums, opaque cursor paging (`{ items, nextCursor }`), an optional `Idempotency-Key` header on creates, and a `version` on transaction edits (409 when stale).

## Consequences

- `src/data/index.ts` switches to `createApiDataSource()`. The Supabase adapters, `src/lib/supabase.ts`, `database.types.ts`, `supabase/` and the Supabase env vars are deleted once nothing uses them.
- The ports change once, to the API's shape: no caller-supplied identity, opaque cursors returning `{ items, nextCursor }`, the new wire fields (`Transaction.householdId`/`version`/…, `Category.householdId`, `RecurringTransaction.createdBy`), `version` on transaction updates, `undoOccurrence`/`skipUpcoming` replacing `recordSkipped`, and new auth methods for the email and Google flows. This breaks ADR 0011's "nothing outside `src/data/` changes" for the hooks that page, the recurring service and the auth screens. That was expected: those were the Supabase-shaped parts of the contract.
- New auth screens: "check your email" after sign-up, confirm-email, forgot-password, reset-password and the Google callback.
- The app depends on the API running locally for development (`docker compose up -d db`, then `dotnet run`). The API's CORS allows `http://localhost:3000` only, which is our dev port.
- The OpenAPI document is the shared artifact between the two repos. Regenerate `schema.d.ts` whenever the API changes; a type error there is the first sign of contract drift.

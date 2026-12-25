# Monorepo progress (ADR 0016)

Branch: `feature/monorepo` (stacked on `feature/dotnet-backend`, PR #27).
Plan and decisions: `docs/adr/0016-monorepo-web-and-mobile.md`.
Each phase ends green (lint, tests, build, fallow) and is one commit.

## Phases

- [x] 0. ADR 0016 — `c4fc94a`
- [x] 1. Workspace shell: app moved to `apps/web`, pnpm workspace + Turborepo — `e3814b7`
- [x] Docker image + `compose.yaml` for the web app — `6e657e0`
- [x] 2. `@budget/domain` + `@budget/config` — `378efb9`
- [x] 3. `@budget/api` + `Platform` seam — `9b4af95`
- [x] 4. `@budget/ledger` + `ServicesProvider`
- [x] 5. `@budget/tokens`
- [ ] 6. `apps/mobile` first slice (Expo)
- [ ] 7. CI and EAS release (configured; not yet run)

## Phase 3: `@budget/api` — done

- `src/data/**` (ports, adapters, `api/`, `DataError`, `IDataSource`, factory)
  and its tests moved to `packages/api`; imports rewritten (40 files).
- `Platform` (`packages/api/src/platform.ts`): async `storage`, `withLock`,
  `onStorageChange`, `canSchedule`, `openUrl`, `openEventStream`.
  `ApiSession`, the auth adapter (Google redirect) and the realtime adapter use
  it; `createApiDataSource({ baseUrl, platform })` replaces `import.meta.env`.
- Web: `src/platform/web-platform.ts`; `src/data/index.ts` builds the data
  source; the per-feature `src/data/<feature>/index.ts` swap points stay until
  phase 4.
- Tests: a test `Platform` (`packages/api/tests/helpers/platform.ts`), the
  `goal()` fixture copied in. `api:types` and `openapi-typescript` moved to
  the package; `pnpm typecheck` added across the workspace.
- Checks: typecheck, lint, tests (domain 82, api 103, web), build, fallow all
  green; dev server renders `/login` and `/`.
- Not verified end to end: a real sign-in against the local API (would create
  an account in the local database).

## Phase 4: `@budget/ledger` + `ServicesProvider` — done

Order: scaffold + categories, then the session chain (auth context, profile,
households, `useLedger`; the active-household store needs a Platform-style
seam since it reads `localStorage` synchronously), then one feature per
commit, then fold `src/data/index.ts` into `src/composition.ts`.

- [x] 4a. Scaffold + categories: `packages/ledger` (`query-keys`,
      `services` = `createServices`, `services-context` = `ServicesProvider` /
      `useServices`, `categories/category-service`). Web: `src/composition.ts`,
      `<ServicesProvider>` in `__root.tsx`, `use-categories` takes the service
      from `useServices()`; `createQueryHarness(fakes)` provides fake services.
      `src/data/categories` and `features/categories/index.ts` removed.
      `use-categories` itself stays in web until `useLedger` moves.
- [x] 4b. Session services: `AuthService`, `OAuthConsentService`,
      `ProfileService`, `HouseholdService` and their schemas / `auth.constant` /
      `time-zone.util` moved to `packages/ledger/src/{auth,profile,households}`
      (flat per feature). `createServices` builds them; the auth context, the
      profile/household hooks and components take them from `useServices()`.
      Barrels `features/{auth,profile,households}/index.ts` and
      `data/{auth,oauth,profile,households}` removed. Tests: `withServices(fakes)`
      (`tests/helpers/services.ts`) for component tests; household fixtures
      copied to `packages/ledger/tests/helpers/household.ts`.
- [x] 4c. Session layer: the auth context (`.ts`, `AuthProvider` takes
      `oauthRedirectUrl`; web passes it from `src/composition.ts`), `useProfile`,
      `useHouseholds`, `useLedger`/`PinLedger` and the active-household store moved
      to `packages/ledger`. New `DevicePreferences` seam (`preferences.ts`, sync
      get/set/subscribe, plus `memoryPreferences()`); `createServices(dataSource,
{ preferences })`; web `src/platform/web-preferences.ts` (localStorage +
      storage event). The `auth-context` boundary carve-out is gone from the web
      ESLint config. Not verified: client hydration in a real browser (the
      Playwright browser was held by another session); SSR of /login, /signup, /,
      /dashboard, /settings returned 200.
- [x] 4d. Transactions: `TransactionService`, `use-transactions`,
      `group-by-day.util` and the shared `use-transaction-mutations` (pulled
      forward from 4h: it only needed the service and `useLedger`) moved to
      `packages/ledger/src/transactions`; the `useLedger` test fixtures copied to
      `packages/ledger/tests/helpers/ledger.ts`.
- [x] 4e. Reports: `ReportService` and `use-reports` moved to
      `packages/ledger/src/reports`; ledger hook tests share
      `freshQueryWrapper(fakes)` (a fresh QueryClient per render).
- [x] 4f. Recurring: `RecurringService`, `use-recurring`, `due`,
      `posted-permissions`, the schema (now `recurring.schema.ts`) and
      `recurring.constant` moved to `packages/ledger/src/recurring`. The last
      per-feature swap-point test (`tests/data/data-source.test.ts`) went with
      `src/data/recurring`.
- [x] 4g. Goals: `GoalService`, `use-goals`, the schema (now
      `goals.schema.ts`), `goals.constant` and `goal.util` moved to
      `packages/ledger/src/goals`. New `@budget/ledger/testing/*` export (the
      package's `tests/helpers/`): web goal tests take the `goal()` fixtures from
      it, so the web copy is gone. `zod` added to fallow's ignored dependencies:
      web no longer imports it, but `@hookform/resolvers` needs the app's copy.
- [x] 4h. Shared ledger hooks: `use-categories`, `use-category-lookup`
      (→ `categories/`), `use-entry-authors`, `use-household-events`
      (→ `households/`). `Services.realtime` is the realtime repository itself
      (no rules to hold); `src/data/realtime` is gone, leaving only
      `src/data/index.ts`. Web tests take the `ledger`/`household` fixtures from
      `@budget/ledger/testing/*`, so the web copies are gone.
- [x] 4i. `src/data/index.ts` folded into `src/composition.ts` (the web
      swap point: data source + services); `src/data/` and the unused
      `feature-public` boundary element are gone. CLAUDE.md, ADR 0016 (status,
      phase 4 as built), ADR 0002 and 0011 (amendment notes),
      `docs/agents/folder-structure.md` and `src/shared/README.md` updated.

## Phase 5: `@budget/tokens` — done

- `packages/tokens/src/palette.ts`: light and dark as resolved values keyed
  by CSS variable name; base values (`paper-*`, `expense`) named once so the
  aliases follow them. `src/css.ts` `toCss()`; `scripts/generate.ts` (run as
  plain TS by Node 22) writes `tokens.css`; a test fails when it is stale.
- Web: `styles.css` imports `@budget/tokens/tokens.css` in place of its
  `:root` / `.dark` blocks. Checked: all 62 variables resolve to identical
  values in both modes, and the built CSS carries both.
- For phase 6: the chart and sidebar tokens are `oklch(...)`, which React
  Native doesn't parse; convert them when the mobile theme first needs them.

## Web finish before phase 6 — done

- Browser check (headless Chrome against `pnpm dev`): `/`, `/login`,
  `/signup` render with no console errors or hydration warnings;
  `/dashboard` and `/settings` redirect to `/login` when signed out; the theme
  menu switches Light → Dark (class, `data-theme`, storage); empty login submit
  shows the zod messages. A signed-in pass was not run (it needs an account in
  the local API).
- Flaky jsdom tests fixed (see Notes).
- `QuickAddForm` and `RecurringForm` use `DatePicker`; no `<input type="date">`
  is left.
- `pnpm check` passes (formatted the files that failed it before).
- ADRs 0003, 0008, 0009 carry ADR 0016 amendment notes.
- `docker compose build` + `up`: the image serves `/`, `/login`, `/signup`,
  `/dashboard` with 200, and its CSS carries the `@budget/tokens` palette.

## Signed-in pass (Playwright, 2026-12-20) — done

- Against the local API with three test accounts
  (`qa-signedin-`, `qa-member-`, `qa-member2-20261220@example.test`; email
  confirmed by hand in the DB, so the `/confirm-email` page itself is untested).
- Passed: signup → login → onboarding; dashboard add / edit transaction;
  reports (Period, Calendar Week); recurring create → server auto-post → Undo;
  goals (math, ignore the active group); settings profile, custom category;
  create group, toggle + save permissions, invite link; second account joins
  via the link and sees the admin's entry with its author; contributor's
  Groups tab hides settings and invites; full reloads hydrate cleanly.
- Fixed: an invite parked before signup was lost after onboarding (both
  `/onboarding` exits went to `/dashboard`, overriding `_authed`'s redirect).
  `/onboarding` now leaves to the parked invite itself.
- Then fixed the minor findings: `/signup` and `/login` redirect a signed-in
  user; zero totals render "$0.00" (no sign); Reports subtitles name the
  view's window ("this month" / "this week" / "in this range"); category
  dialogs have a `Description`, the preview no longer repeats the title, and
  swatches are labelled by color name; contributors get a role badge.

## Phase 6: `apps/mobile` — in progress

- [x] 6a. Install: `create-expo-app` (SDK 58, Expo Router, TS) in
      `apps/mobile`, named "Budget" with the `budget://` scheme; template
      screens, images and unused deps (`@expo/ui`, glass effect, image,
      symbols, device, gesture handler, react-native-web) removed, and no
      mobile web target. The catalog pins React 19.3.0 (Expo's choice), so web
      moved from 19.2.7; `nodeLinker: hoisted` for Metro.
      `src/expo-types.d.ts` references `expo/types` so `tsc` passes on a clean
      checkout (`expo-env.d.ts` is gitignored). Runtime-only deps (plugins,
      router peers, Reanimated) are in fallow's `ignoreDependencies`.
      Checks: 17/17 turbo tasks uncached (web on React 19.3), `expo-doctor`
      20/20, `expo install --check`, `expo export` bundles iOS + Android,
      fallow pass. Not yet run on a device or simulator.
- [x] 6b. NativeWind 4 + React Native Reusables, theme from
      `@budget/tokens/nativewind` (no `oklch` left: Graphite, ADR 0017).
- [x] 6c. Mobile `Platform` (`expo-secure-store`, `readEventStream` over
      `expo/fetch`, `expo-web-browser` auth session), `DevicePreferences`
      (`expo-sqlite/kv-store`), `src/composition.ts`.
- [x] 6d. Sign in (email + Google/PKCE), Activity list, quick add, realtime.
      Details per step in `.scratch/mobile/PROGRESS.md`.
- [x] 6f. Every remaining screen, and search/filters on Activity (step 9 of
      `.scratch/mobile/PROGRESS.md`).
- [ ] 6e. Run on a phone in Expo Go against the local API (not done: no
      simulator on this Mac).
- Gotcha: a non-interactive `pnpm install` hung after the linker change
  (waiting on the purge prompt), and again after printing "Done"; run it with
  stdin from `/dev/null` (`pnpm install < /dev/null`).

## Phase 7: CI and EAS — configured, not yet run

- [x] `web.yml`, `mobile.yml`: path-filtered checks. Every step was run in a
      clean clone of the working tree (frozen install, prettier, turbo,
      expo-doctor 20/20, iOS + Android bundle).
- [x] `mobile-release.yml`, `mobile-update.yml`, `apps/mobile/eas.json`,
      `expo-updates` with the `fingerprint` runtime version.
- [x] Release guard: `apps/mobile/scripts/check-release-env.ts` stops a build or
      update whose `EXPO_PUBLIC_API_URL` or `EXPO_PUBLIC_WEB_URL` is missing or
      not `https`.
- [x] `fallow-duplicates.yml`: dropped `version: 11`, which conflicts with
      `packageManager` (`pnpm@11.10.0`) in `pnpm/action-setup`.
- [ ] Push and see the workflows pass on GitHub.
- [ ] One-time EAS setup (`apps/mobile/README.md`): needs the Expo, Apple and
      Google accounts, and a deployed `https` API.
- [ ] Confirm the app id `com.bisheshxx.budget` before the first store upload.

## Notes

- Flaky under load (fixed): `RangeFilter`, `HouseholdSettingsForm` and
  `CreateHouseholdForm` sometimes failed when other suites or a build ran at
  the same time. Testing Library's async timeout is now 5 s
  (`tests/setup.ts` in web and ledger; every wait settles in <150 ms normally),
  and the calendar test finds day buttons by `data-day` instead of a slow role
  query (1.3 s → 0.6 s).

- fallow can't follow a service taken from `useServices()` to its class
  members: a moved service needs a test that calls its methods on a
  `new X(repo)` directly (OAuthConsentService got one for this reason).
- The codemods live in the session scratchpad (`move.py`: rewrite imports
  from a move map then `git mv`; `use_services.py`: swap a barrel singleton
  for `useServices()`), not committed.

- Package source uses relative imports; package tests import `#/<path>` (own `src`).
- The temporary import codemod lives outside the repo (not committed).

# Monorepo for the web and mobile apps, sharing everything below the UI

## Status

accepted; in progress (proposed 2026-12-14). Phases 1–5 are built on `feature/monorepo`. Phase 6 (`apps/mobile`) has every main screen built: sign-in and sign-up, onboarding, Home, Activity with search and filters, Reports, Goals, Settings, recurring, categories, groups and realtime. It has not been run on a device yet. Phase 7 (CI and EAS) is configured but has not run: the workflows need a push, and EAS needs the one-time account setup in `apps/mobile/README.md`. Progress is tracked in `.scratch/monorepo/PROGRESS.md` and `.scratch/mobile/PROGRESS.md`. Two choices below changed during phase 6: realtime on mobile uses `readEventStream` (`@budget/api/event-stream`) over the streaming global `expo/fetch`, not `react-native-sse`; and Google sign-in on mobile uses an auth session with PKCE ([ADR 0017](./0017-graphite-palette-and-native-google-sign-in.md)). Each phase leaves the web app green. The mobile app is an Expo (React Native) app in the same repo.

## Context

We want a mobile app alongside the web app. Most of the frontend has nothing to do with the DOM: domain types, zod schemas, constants, money and Period maths, the repository ports and the API adapters, `DataError`, the services, the query keys and the TanStack Query hooks. That code is also where the subtle rules live: Household scoping, Period boundaries in the Household's time zone, cursor pages, `version` on transaction updates. Two copies in two repos would drift, and the drift would show up as bugs on one platform only.

Very little code below the UI touches browser globals:

- `src/data/api/api-session.ts`: refresh token in `localStorage`, `navigator.locks` for the single-flight refresh, the `storage` event for cross-tab sync, and the `typeof window` guard for SSR.
- `src/data/realtime/api-realtime-repository.ts`: `@microsoft/fetch-event-source`.
- `src/data/auth/api-auth-repository.ts`: `window.location.assign` for OAuth.
- `src/shared/lib/active-household-storage.ts`: `localStorage`.

The UI can't be shared. shadcn/Radix, Tailwind classes, recharts and react-day-picker are DOM-only.

A second problem is service wiring. Today each feature's `index.ts` builds a module-level singleton from the module-level `dataSource` (ADR 0011). A shared package can't do that, because it doesn't know which platform it runs on.

## Decision

- **One pnpm workspace with Turborepo.** `apps/web` is today's app, moved as-is. `apps/mobile` is Expo with Expo Router, NativeWind and React Native Reusables. The workspace switches to `nodeLinker: hoisted` (in `pnpm-workspace.yaml`) for Metro when `apps/mobile` is added in phase 6. A pnpm catalog pins one React version, chosen by the Expo SDK.
- **Five packages, layered `domain` ← `api` ← `ledger` ← apps:**
  - `packages/domain`: types, zod schemas, constants, `money`, `period`, utils. Pure TS, with no React.
  - `packages/api`: the ports, the API adapters, `ApiSession`, the `openapi-fetch` client, `schema.d.ts` (and `pnpm api:types`), `DataError`, `IDataSource`, `createApiDataSource`. No React, no DOM.
  - `packages/ledger`: services, hooks, query keys, stores, `ServicesProvider`. React, no DOM.
  - `packages/tokens`: the paper + teal palette (ADR 0005) as one TS object. It generates the web CSS vars and the NativeWind theme.
  - `packages/config`: shared tsconfig, ESLint and Prettier presets.
- **Packages are internal packages that ship TS source** with no build step. Vite and Metro compile them. Each `exports` field maps `"./*"` to `"./src/*.ts"`, so imports stay explicit leaf paths (`@budget/domain/types/category.type`) and the no-barrel rule from ADR 0003 still holds. `@budget` is a placeholder scope.
- **One `Platform` seam, injected by each app.** `createApiDataSource({ baseUrl, platform })` takes async `storage`, `withRefreshLock`, an optional `onSessionChange`, `openEventStream` and `openExternalUrl`:

  | Need           | Web                      | Mobile                           |
  | -------------- | ------------------------ | -------------------------------- |
  | Refresh token  | `localStorage`           | `expo-secure-store`              |
  | Refresh lock   | `navigator.locks`        | in-memory promise                |
  | Cross-tab sync | `storage` event          | not needed                       |
  | Realtime       | `fetch-event-source`     | `readEventStream` + `expo/fetch` |
  | OAuth redirect | `window.location.assign` | `expo-web-browser` + deep link   |
  | SSR            | store returns null       | n/a                              |

- **Services come from a React context, not module singletons.** `createServices(dataSource)` builds every service. Each app's composition root (`apps/<app>/src/composition.ts`) builds the data source and services, and passes them to `<ServicesProvider>`. Hooks call `useServices()`. This replaces the wiring in feature `index.ts` files. Each app's composition root becomes the swap point from ADR 0011.
- **A feature splits in two.** Its logic (services, hooks, schemas, types, utils, constants) lives in `packages/ledger/src/<feature>/`. Its UI lives in `apps/<app>/src/features/<feature>/components/`, under the same feature name.
- **Tests stay in a top-level `tests/` folder per package and per app,** still mirroring `src/`. Hook tests use a test `ServicesProvider` with fakes instead of `vi.mock` on a feature `index.ts`.
- **Boundaries are enforced by ESLint.** `eslint-plugin-boundaries` enforces the package layering. `no-restricted-globals` bans `window`, `document`, `localStorage` and `navigator` in `packages/*`. The ADR 0009 feature rules still apply inside each app.
- **Web and mobile deploy separately.**
  - The web host builds `apps/web` (root directory `apps/web`, or `turbo run build --filter=web`).
  - Mobile ships with EAS Build/Submit from `apps/mobile`, and JS-only fixes go out through EAS Update with a `runtimeVersion` policy.
  - CI runs one workflow per app, filtered by path: `apps/<app>/**`, `packages/**` and `pnpm-lock.yaml`.
  - Store builds are manual or tag-triggered (`mobile-vX.Y.Z`). The apps are versioned independently.
- **Phases.** Each is its own commit or PR, with web green at the end of each: 0. This ADR.
  1. Workspace shell: `git mv` the app into `apps/web`, add root scripts through Turborepo, fix config paths. Zero import changes. **Done.**
  2. `config` + `domain`: codemod about 40% of the roughly 440 changed import lines. **Done.** Feature type modules moved too (the `api` ports depend on them); `CATEGORY_ICON_NAMES` moved from the web `CategoryIcon` into `domain`, with the registry typed against it.
  3. `api` + `Platform`, plus `apps/web/src/platform/web-platform.ts`: about 14%. **Done.** The `Platform` methods as built: async `storage` (`get`/`set`), `withLock(name, fn)`, optional `onStorageChange`, `canSchedule`, `openUrl`, `openEventStream` (the `@microsoft/fetch-event-source` shape). The per-feature `src/data/<feature>/index.ts` swap points stay in the web app until phase 4's `ServicesProvider` replaces them.
  4. `ledger` + `ServicesProvider`, one feature per commit, smallest (categories) first: about 46%. **Done.** As built: `createServices(dataSource, { preferences })`, where `DevicePreferences` (`@budget/ledger/preferences`) is a second, synchronous seam for small per-device settings (the remembered active Household is read during render, which async `Platform.storage` can't serve). `AuthProvider` takes the OAuth redirect URL from the app. Features keep no barrel: each app's `src/composition.ts` builds the data source and the services. A feature's logic sits flat in `packages/ledger/src/<feature>/`. `services.realtime` is the realtime repository itself. The package's test fixtures are exported as `@budget/ledger/testing/*`.
  5. `tokens`. **Done.** As built: `packages/tokens/src/palette.ts` holds both modes as resolved values (no `var()`), keyed by the CSS variable name; `pnpm --filter @budget/tokens generate` writes `tokens.css`, which the web stylesheet imports, and a test fails when it is stale. The chart and sidebar tokens are still `oklch(...)`, which React Native can't parse, so phase 6 converts them when the mobile theme first needs them.
  6. `apps/mobile` first slice: sign in, then the transaction list, then quick add, with realtime from the web app showing up on the phone.
  7. CI and EAS release. **Configured, not yet run.** As built: `web.yml` and `mobile.yml` check pull requests and pushes to `dev`/`main`, filtered by path; `mobile-release.yml` starts an EAS build from a `mobile-vX.Y.Z` tag or by hand (submitting to the stores is a manual choice); `mobile-update.yml` publishes an EAS Update by hand. The `runtimeVersion` policy is `fingerprint`, so an update can't reach a build whose native code differs, at the cost of needing a new build after any native change. The channels `preview` and `production` each use the EAS environment of the same name for `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_WEB_URL`, and a release stops if either is missing or not `https`. There is no `development` profile, because everything still runs in Expo Go.

## Considered options

- **A separate repo for the mobile app:** rejected. The domain, data and hook layers would be copied and would drift. Only the generated `schema.d.ts` would stay in sync, not the logic built on it.
- **Restructure everything up front:** rejected in favour of phases. Phase 1 moves files without changing code, and later phases move code only when mobile needs it. This is ADR 0003's "promote on the second consumer" rule, applied across apps.
- **Published or pre-built packages:** rejected. A build step for each package adds watch and sync problems, and both bundlers already compile TS.
- **Package barrels (`@budget/domain`):** rejected. They bring back the import cycles ADR 0003 avoids, and they hide what a file depends on.
- **Keep module singletons and set the data source at boot (`configureDataSource()`):** rejected. It means global mutable state, and the tests would still need module mocks.
- **Nx instead of Turborepo:** rejected for now. It's heavier than two apps and five packages need.
- **Bare React Native instead of Expo:** rejected. Expo's dev builds and config plugins cover our native needs, and EAS gives us builds, store submits and over-the-air updates.

## Consequences

- Import paths change from `#/…` to `@budget/<package>/…` for code that moves. `#/` remains the alias inside each app.
- Amend ADR 0002 (the feature split), ADR 0003 ("shared" now also spans apps), ADR 0008 (it applies inside each app), ADR 0009 (package rules) and ADR 0011 (the swap point is each app's composition root, and the factory takes a `Platform`). Update `CLAUDE.md`, `docs/agents/folder-structure.md` and `src/shared/README.md` as the phases land.
- Mobile users stay on old builds, so the .NET API must stay backward-compatible with the oldest supported mobile version: add fields, deprecate before removing. A web deploy reaches everyone at once; a shared-package change reaches phones only with the next build or EAS Update.
- Native Google sign-in may need API support (a native client id or an id-token exchange endpoint). Raise it in `../Budget-tracker-api` before phase 6.
- SSR must keep never holding tokens. The web `Platform` owns that guard now, and a test asserts it.
- A change in `packages/**` triggers CI for both apps. That's correct, because both depend on it.

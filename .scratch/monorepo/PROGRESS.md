# Monorepo progress (ADR 0016)

Branch: `feature/monorepo` (stacked on `feature/dotnet-backend`, PR #27).
Plan and decisions: `docs/adr/0016-monorepo-web-and-mobile.md`.
Each phase ends green (lint, tests, build, fallow) and is one commit.

## Phases

- [x] 0. ADR 0016 — `c4fc94a`
- [x] 1. Workspace shell: app moved to `apps/web`, pnpm workspace + Turborepo — `e3814b7`
- [x] Docker image + `compose.yaml` for the web app — `6e657e0`
- [x] 2. `@budget/domain` + `@budget/config` — `378efb9`
- [x] 3. `@budget/api` + `Platform` seam — `d9af552`
- [ ] 4. `@budget/ledger` + `ServicesProvider`
- [ ] 5. `@budget/tokens`
- [ ] 6. `apps/mobile` first slice (Expo)
- [ ] 7. CI and EAS release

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

## Notes

- Package source uses relative imports; package tests import `#/<path>` (own `src`).
- The temporary import codemod lives outside the repo (not committed).

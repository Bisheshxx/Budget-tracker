# Folder Structure

Use this as the Budget-tracker source of truth when reorganizing code. The global `frontend-folder-structure` skill gives the workflow; this file gives the local decisions.

## Layers

- `src/routes/` is the TanStack Start app layer. Keep route files, search validation, loaders, layout, and page composition here.
- `apps/web/src/features/<feature>/components/` owns the feature's web UI. Its logic (service, hooks, schema, constants, utils) lives in `packages/ledger/src/<feature>/`, its port and adapter in `packages/api/src/<feature>/`, and its types in `packages/domain/src/types/` (see `docs/adr/0016`). Paths below without a package are relative to `apps/web`.
- `src/shared/` owns code reused by 2+ features and has no barrel. Import leaf modules directly.
- Feature boundaries are ESLint-enforced (`eslint-plugin-boundaries`, see `docs/adr/0009`): a feature may import only itself, `shared`, or the `@budget/*` packages — never another feature's internals. If lint flags a cross-feature import, promote the code to `src/shared/` (UI) or `@budget/ledger` (logic) rather than carving out a lint exception.
- `src/composition.ts` is the web app's composition root and backend swap point: it builds the data source (`@budget/api`) and the services (`@budget/ledger`). `src/platform/` holds the web `Platform` and `DevicePreferences`.
- `packages/api/src/<domain>/` stays flat: `I<X>Repository.ts` and `api-<domain>-repository.ts`. `packages/ledger/src/<feature>/` is flat too.
- `src/lib/` is shared infrastructure only.
- `src/components/ui/` stays the shadcn location configured by `components.json`.

## Feature Shape

Feature folders may mirror this shape when useful:

```txt
src/features/<feature>/
  components/
  contexts/
  hooks/
  schemas/
  services/
  server/
  types/
  utils/
  constants/
```

Do not create empty folders just for symmetry. Existing flat feature files can stay until a focused refactor moves them.

## Naming

- Components: `PascalCase.tsx`.
- Contexts/providers: `contexts/<area>-context.tsx`.
- Hooks: `use-thing.ts`.
- Services: `thing-service.ts`.
- Schemas: `schemas/<feature>.schema.ts` for structured features, or existing `schema.ts` for flat ones.
- Types: `types/<feature>.type.ts` for structured features, or existing `types.ts` for flat ones.
- Utils: `utils/<area>.util.ts`.
- Constants: `constants/<feature>.constant.ts`.
- Repository interfaces: `I<X>Repository.ts`.

## Refactor Checklist

1. Inspect current imports, tests, docs, route ownership, and aliases before moving files.
2. Move one boundary at a time: feature internals, shared promotions, data ports, or route thinning.
3. Keep route files and shadcn primitives in their framework/tooling-owned locations.
4. Update imports, tests, and architecture docs in the same change.
5. Don't add barrels: features have none, and services are wired in `createServices` and the app's `src/composition.ts`.
6. Run `pnpm lint`, `pnpm test`, and `pnpm build` after code moves.

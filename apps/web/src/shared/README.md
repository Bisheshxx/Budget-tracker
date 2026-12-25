# `src/shared/` — cross-feature application code

Home for application code that is **shared across features but owned by none** and
carries **domain meaning** — so it doesn't belong in `src/lib/` (pure infra) or
`src/components/` (app chrome + shadcn `ui/` primitives).

## What goes where

- **`@budget/domain`** (`packages/domain`) — domain types, zod schemas, constants,
  money and Period helpers shared with the mobile app (see ADR 0016). Pure TS:
  anything React- or DOM-free that both apps need goes there, not here.
- **`@budget/ledger`** (`packages/ledger`) — every service, TanStack Query hook,
  query key and rule below the UI, shared with the mobile app. Hooks reused across
  features (`useLedger`, `useProfile`, `useCategories`, …) live there, not here.
- **`src/lib/`** — web framework/infra plumbing, no domain meaning (`cn`, error
  toasts).
- **`src/components/`** — app chrome (`Header`, `Footer`, `ThemeToggle`) + shadcn
  `ui/` primitives.
- **`src/shared/`** — cross-feature hooks, services, and domain-specific
  components reused by **2+ features**.
- **`src/features/<feature>/`** — anything used by a single feature stays there.
  Promote to `shared/` only when a **second** feature needs it.

## Conventions

- Subfolders: `components/`, `hooks/`, `services/`, `schemas/`, `stores/`, `lib/`,
  `utils/`,
  `database/`, `types/`, `constants/` (add others only when the ownership is
  clear).
  `stores/` holds zustand stores for **ephemeral client UI state only** (e.g. which dialog is
  open) — never per-user data, which would leak across requests during SSR (see ADR 0007).
- Cross-app constants live in `@budget/domain/constants/<area>.constant.ts`, e.g.
  `@budget/domain/constants/period.constant`. Feature-owned constants use the same pattern
  inside the feature's ledger folder, e.g. `@budget/ledger/recurring/recurring.constant`.
- Files inside `utils/` use `<area>.util.ts` naming, e.g.
  `string.util.ts` or `array.util.ts`. Use `lib/` instead for larger named
  modules such as `period.ts` or `money.ts`.
- **No barrel `index.ts`** (features have none either; services are wired in
  `@budget/ledger`'s `createServices` and `src/composition.ts`) — import leaf modules
  by explicit path: `#/shared/hooks/use-foo`, `#/shared/components/Foo`. This
  avoids import cycles (see ADR 0002) and ADR 0003.
- Naming: component files PascalCase (`MoneyAmount.tsx`); hooks/services/schemas
  kebab-case (`use-media-query.ts`).
- Tests mirror this tree under `tests/shared/`.
- **`eslint-plugin-boundaries` enforces this at lint time** (see ADR 0009): a
  feature may import only itself, `shared`, or the
  `@budget/*` packages — never another feature's internals. That's what
  keeps this folder honest going forward instead of drifting like `categories`/
  `profile`/`transactions` did before ADR 0009's promotions.

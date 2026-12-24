# Mobile app progress (ADR 0016, phase 6)

Branch: `feature/monorepo`. App: `apps/mobile` (Expo SDK 58, Expo Router, TS).
Plan and decisions: `docs/adr/0016-monorepo-web-and-mobile.md`. The workspace
side of phase 6 is also summarised in `.scratch/monorepo/PROGRESS.md`.

**Goal of the first slice:** sign in with email → see the active Household's
transactions → quick add one → an entry made on the web appears on the phone
without a refresh.

Rules carried over from the web: every service and hook comes from
`@budget/ledger` through `useServices()`; the backend is chosen only in
`apps/mobile/src/composition.ts`; colours come only from `@budget/tokens`;
money goes through `formatMoney`; "today" comes from `useLedger().today`.

Each step ends green (typecheck, lint, tests, fallow, `expo-doctor`,
`expo export`) and is one commit.

## Steps

- [x] **1. Install** — `ced0048`. Expo app scaffolded and stripped to a
      placeholder screen; React 19.3.0 in the catalog; `nodeLinker: hoisted`.
- [ ] **2. Styling: NativeWind + React Native Reusables**
  - Install NativeWind (check the docs for the version SDK 58 supports, and
    whether it is on Tailwind v3 or v4), its Babel/Metro config and
    `global.css`.
  - Generate the NativeWind theme from `packages/tokens/src/palette.ts`
    (light + dark), the way `tokens.css` is generated for the web. Convert
    the `oklch(...)` chart/sidebar tokens to hex, since React Native can't
    parse them; a test keeps the generated file in sync.
  - Add React Native Reusables (the shadcn-style kit for RN) and its first
    components: `Button`, `Input`, `Text`, `Card`, `Label`.
  - ESLint for the app (`eslint-config-expo` + the shared base) with the same
    raw-colour guard the web has.
  - Done when the placeholder screen uses the paper + teal theme in light and
    dark.
- [ ] **3. Platform + composition root**
  - `src/platform/mobile-platform.ts`: refresh token in `expo-secure-store`;
    `withLock` just runs `fn` (one process); no `onStorageChange`;
    `canSchedule: true`; `openUrl` via `expo-web-browser`/`Linking`;
    `openEventStream` (see the decision below).
  - `src/platform/mobile-preferences.ts`: `DevicePreferences` needs
    synchronous reads; use `expo-sqlite/kv-store` (sync API, works in Expo
    Go) rather than MMKV (needs a dev build).
  - `src/composition.ts`: `createApiDataSource({ baseUrl, platform })` +
    `createServices`, with the API URL from `EXPO_PUBLIC_API_URL`.
  - Root layout: `QueryClientProvider` → `ServicesProvider` → `AuthProvider`.
  - Tests for the platform adapters.
- [ ] **4. Sign in (email)**
  - `(auth)/sign-in` screen: react-hook-form + `credentialsSchema` from
    `@budget/ledger/auth/auth.schema`, the same rules as the web form.
  - Route guard: signed out → sign in; signed in without a profile → a
    message to finish onboarding on the web for now.
  - Sign out from a simple settings screen.
- [ ] **5. Transaction list**
  - `useTransactionsInfinite` in a `FlatList`/`SectionList` with day headers
    (`group-by-day.util`), pull to refresh, load more at the end.
  - **The Activity list must be infinite-scroll pagination**, not one big
    fetch and not page buttons. The API serves cursor pages
    (`{ items, nextCursor }`): call `fetchNextPage()` from `onEndReached`
    (with an `onEndReachedThreshold` of about 0.5) while `hasNextPage` is
    true, guard against `isFetchingNextPage`, show a small "Loading more…"
    footer while a page loads, and an end-of-list line once `nextCursor` is
    null. Search and the All / Spent / Income filters restart from the first
    page (they're part of the query key). Pull to refresh refetches from the
    first page. The Graphite design prototype (claude.ai artifact "Budget
    mobile — dashboard & reports designs") shows the whole list at once only
    because its sample data is small. Don't copy that.
  - Period summary card (`usePeriodSummary`), money through a mobile `Money`
    component that calls `formatMoney`.
  - Household switcher (from `useHouseholds`) so a group can be viewed.
- [ ] **6. Quick add**
  - Bottom sheet or modal with amount, income/expense, category, date, note;
    `useCreateTransaction` scoped by `useLedger()`.
  - Native date picker and a category picker built from the Reusables
    primitives.
- [ ] **7. Realtime**
  - Mount `useHouseholdEvents` in the signed-in layout; an entry added on the
    web shows up on the phone.
  - Close the stream when the app goes to the background and reopen it (with
    a refetch) when it comes back (`AppState`).
- [ ] **8. Wrap-up**
  - Run on a real phone through Expo Go against the local API; record the
    pass here.
  - Update `CLAUDE.md` (mobile commands and layout) and ADR 0016's status.

## Decisions to make

- **Realtime transport.** `Platform.openEventStream` takes the
  `fetch-event-source` options shape. React Native's built-in `fetch` can't
  stream, so either (a) read the stream with `expo/fetch`, which supports
  streaming, and parse SSE in a small helper, or (b) wrap `react-native-sse`
  (XHR-based) to fit that shape. Leaning (a): no extra dependency and the same
  options as the web.
- **Google sign-in — decided (ADR 0017).** The API now accepts the exact
  `budget://auth/callback` link (`Auth:NativeRedirectUris`) with a required
  PKCE S256 `codeChallenge`; `exchangeOAuthCode(code, codeVerifier)` finishes
  it. The ports and service already take both. The app still needs the
  screen: make the verifier (`expo-crypto`), open the start URL with
  `WebBrowser.openAuthSessionAsync`, read `?code=`, exchange. Add it to step 4
  after email works. Expo Go's `exp://…/--/auth/callback` goes in the API's
  user-secrets.
- **Palette — decided (ADR 0017).** Graphite replaces paper + teal on both
  apps; every token is hex/rgba (no `oklch`), and categories draw through
  `category-*` tokens via `categoryColorToken`. Mobile main buttons use the
  inverse `foreground` / `background` pair.
- **Onboarding on mobile.** Out of the first slice: a new account finishes
  onboarding on the web. Add it after the slice if wanted.
- **Mobile tests.** The logic is already tested in the packages. For the app:
  `jest-expo` + React Native Testing Library for screens, or keep to plain
  unit tests of the platform adapters for now.
- **Expo Go vs a dev build.** Everything above runs in Expo Go, so no native
  build is needed until phase 7 (EAS).

## Notes

- A phone can't reach `localhost`: set `EXPO_PUBLIC_API_URL` to the Mac's LAN
  address (e.g. `http://192.168.x.x:5222`), and make sure the API listens on
  that interface.
- Run `pnpm install < /dev/null` when installing non-interactively: pnpm hangs
  otherwise (see `.scratch/monorepo/PROGRESS.md`).
- Check the Expo SDK 58 docs before using an Expo API
  (`https://docs.expo.dev/versions/v58.0.0/`); `apps/mobile/AGENTS.md` says
  the same.

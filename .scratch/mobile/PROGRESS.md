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
- [x] **2. Styling: NativeWind + React Native Reusables**
  - NativeWind **4.2.7** (stable `latest`; Tailwind **v3.4**). v5 is still an
    RC and its docs only name SDK 57. Root `node_modules` now holds Tailwind
    3.4 for mobile; the web resolves its own v4 from `apps/web/node_modules`.
  - Theme: `@budget/tokens/nativewind` (`nativewindColors`, `nativewindBase`,
    `nativewindRadius`) read by `apps/mobile/tailwind.config.ts` through a
    plugin's `addBase`. Nothing generated: hex tokens become channel vars
    (`--primary: 53 89 224`, read as `rgb(var(--primary) / <alpha-value>)`
    so `bg-primary/90` works), rgba tokens stay whole. Light on `:root`, dark
    under `@media (prefers-color-scheme: dark)` (css-interop maps that to
    the system scheme; `colorScheme.set()` overrides). `src/lib/theme.ts`
    gives resolved values for non-className spots (Stack background).
  - Reusables `text`, `button`, `input`, `card`, `label` copied from the
    registry (`https://reactnativereusables.com/r/nativewind/<name>.json`)
    into `src/components/ui/`; the CLI wasn't used. Button's default
    variant is Graphite's near-black (`bg-foreground` / `text-background`).
    `PortalHost` is in the root layout.
  - ESLint: shared base + `noRawColors`, now exported from `@budget/config`
    and used by web too. `eslint-config-expo` not added (it redefines the
    `import` plugin the TanStack base already sets).
  - `@rn-primitives/*` auto-install `react-native-web` as a peer, which made
    `expo export` build web: `app.json` now pins `platforms` to iOS/Android.
  - Icons (`lucide-react-native` + `react-native-svg`) deferred until a
    screen needs them.
  - Checks: 17/17 turbo tasks, prettier, fallow, `expo-doctor` 20/20,
    `expo export` iOS + Android; Tailwind CLI output checked by hand (vars,
    dark block, `active:bg-foreground/90`). **Not yet seen on a device**: no
    simulator on this Mac; check light/dark in Expo Go at step 8 (or sooner).
- [x] **3. Platform + composition root**
  - `src/platform/mobile-platform.ts`: `createMobilePlatform({ secureStore,
openUrl })`: refresh token in `expo-secure-store` (null deletes);
    `withLock` runs `fn`; no `onStorageChange`; `canSchedule: true`;
    `openUrl` → `WebBrowser.openBrowserAsync` (Google sign-in will use
    `openAuthSessionAsync` instead, step 4); `openEventStream` →
    `readEventStream`.
  - **Realtime transport decided: option (a).** In SDK 58 `expo/fetch` is
    the global `fetch` on iOS/Android and streams, so the existing
    `ApiRealtimeRepository` works unchanged. `@budget/api/event-stream`
    (`readEventStream` + `createEventParser`) implements the
    fetch-event-source contract on fetch + streams, tested under Node
    (CRLF split across chunks, `retry:`, reopen on close, stop, abort).
    No `react-native-sse`.
  - `src/platform/mobile-preferences.ts`: `createMobilePreferences(store)`
    over `expo-sqlite/kv-store`'s sync API.
  - `src/composition.ts`: `EXPO_PUBLIC_API_URL` (default
    `http://localhost:5222`), `oauthRedirectUrl` =
    `Linking.createURL('auth/callback')`.
  - Root layout: `QueryClientProvider` → `ServicesProvider` →
    `AuthProvider`. `src/lib/query-client.ts` maps `AppState` to TanStack's
    `focusManager` (foregrounding refetches stale queries).
  - Mobile tests: plain Vitest under Node (`vitest.config.ts`, `@` alias),
    native modules passed in as fakes (no `vi.mock`). jest-expo / RNTL not
    added.
  - Checks: 18/18 turbo tasks, prettier, fallow, `expo export` iOS + Android.
- [x] **4. Sign in (email + Google)**
  - Email: `src/app/sign-in.tsx` + `features/auth/components/SignInForm`
    (react-hook-form + `credentialsSchema`; RHF and `@hookform/resolvers` are
    now catalog deps of both apps). `src/components/FormField.tsx` is the
    mobile twin of the web's `FormField` (Label, control, zod message).
    Unconfirmed email → notice with "Send the link again".
  - Guard: root `RootNavigator` uses `Stack.Protected` (signed in → `(app)`,
    signed out → `sign-in`) and holds the splash screen until the session
    resolves. `(app)/_layout.tsx` shows `FinishOnboarding` (do it on the web)
    to a user without a display name.
  - `(app)/index.tsx` placeholder home ("Hi, name" + Settings link);
    `(app)/settings.tsx` shows the email and signs out.
  - Google (ADR 0017): `useGoogleSignIn` makes a PKCE pair
    (`features/auth/utils/pkce.util.ts`, tested against RFC 7636 appendix B),
    calls `signInWithGoogle({ codeChallenge })`, reads the result URL from
    `authSession` (`src/platform/auth-session.ts`: Platform.openUrl →
    `WebBrowser.openAuthSessionAsync`, result handed to the waiting hook),
    then `exchangeOAuthCode(code, verifier)`. `AuthProvider` now passes
    both through. **Expo Go**: add the `exp://<LAN-IP>:8081/--/auth/callback`
    link to the API's `Auth:NativeRedirectUris` in user-secrets.
  - Not run on a device yet (no simulator here).
- **Fixed: two Reacts.** `packages/ledger/node_modules` and
  `apps/web/node_modules` still held React 19.2.7 from before the hoisted
  linker (pnpm never cleared them), so expo-doctor found duplicates and web
  tests ran on 19.2.7. All app/package `node_modules` were moved to the
  session scratchpad and reinstalled; one React 19.3.0 now. If it recurs:
  move those folders aside and `pnpm install < /dev/null`.
- [x] **5. Transaction list**
  - `(app)/index.tsx`: header (greeting, Settings), `HouseholdSwitcher`
    (chips; hidden with only Personal), `PeriodSummaryCard`, then
    `ActivityList`.
  - `ActivityList`: `SectionList` over `useTransactionsInfinite()` (current
    Period), day sections from `groupByDay` / `formatDayLabel` with the
    day's net. Infinite scroll: `onEndReachedThreshold` 0.5, `fetchNextPage`
    only while `hasNextPage && !isFetchingNextPage`, "Loading more…" footer,
    end line once `nextCursor` is null. Pull to refresh →
    `invalidateTransactionViews` (refetches from the first page).
  - Search and the All / Spent / Income filters came later, in step 9.
  - `shared/components/Money` (formatMoney + tones), `CategoryDot`
    (`categoryColor(hex, scheme)` in `lib/theme.ts`, a style since the token
    is only known at run time).
  - Branching lives in `features/transactions/utils/activity.util.ts`
    (tested); fallow's commit gate scores untested component complexity.
- [x] **6. Quick add**
  - `(app)/add.tsx`, presented as a modal sheet (`(app)/_layout.tsx`),
    opened from a floating "Add entry" button on Home.
  - `features/transactions/components/QuickAddForm`: `quickAddSchema` +
    `useCreateTransaction()` (scoped by `useLedger()`); date defaults to
    `useLedger().today` and can't be in the future. Type as two buttons,
    amount (decimal pad), note (required, ≤280), category, date.
  - `shared/components/DateField`: `@react-native-community/datetimepicker`
    (in Expo Go): iOS compact inline picker, Android dialog via
    `DateTimePickerAndroid.open`; values stay `YYYY-MM-DD`.
  - `shared/components/CategoryChips`: horizontal chips with `CategoryDot`;
    '' = Uncategorized.
  - Creating a category from the phone isn't offered (web only for now).
- [x] **7. Realtime**
  - `features/households/components/HouseholdEvents` (mounted in
    `(app)/_layout.tsx`) runs `useHouseholdEvents` only while
    `useAppActive()` (`src/lib/use-app-active.ts`, AppState through
    `useSyncExternalStore`) is true: backgrounding unmounts it, which closes
    the stream; foregrounding reopens it, and `focusManager` refetches stale
    queries, covering what was missed.
  - Not tried against the live API yet (it wasn't running and needs a
    confirmed account): check at step 8 that a web entry appears on the
    phone without a refresh.
- [x] **9. The remaining screens**
  - Tabs (Home, Activity, Reports, Goals, Settings) plus recurring,
    categories, profile, groups/members/invites, sign-up, forgot password and
    onboarding, one commit per feature.
  - Search and type filter on Activity: server-side (`type`, `q` on the
    API's list endpoint), in the key of `queryKeys.transactions.infinite`.
    The API change is in `../Budget-tracker-api`'s working tree, uncommitted.
  - Every screen and the main edit sheets were rendered once in Chrome from a throwaway
    react-native-web copy with canned API data (light, some dark): no page
    errors. That says nothing about native pickers, the keyboard, secure
    storage, Google sign-in or realtime.
- [ ] **8. Wrap-up**
  - Run on a real phone through Expo Go against the local API; record the
    pass here.
  - `CLAUDE.md` and ADR 0016's status are updated.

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
- **Onboarding on mobile — built** (step 9).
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

## Graphite prototype, screen by screen (2026-12-25)

The app was rebuilt to match the "Graphite" prototype in light and dark, sheets
included, instead of looking like the web.

- Foundation: Manrope, `ink`/`segment`/`scrim`/shadow tokens, `Sheet`, `Chip`,
  `Segmented`, `DateChips` (native picker), toasts, `ScreenHeader`.
- Adding an entry, switching or creating a group, joining, and the profile are
  sheets now: `/add`, `/join`, `/new-group` and `/profile` are gone. Recurring is
  under Home and Categories/Group are under Settings, so the tab bar stays.
- Where the prototype and the product differ, the product's rules won: goals are
  a spending limit with a reward (ADR 0015), not savings; built-in categories
  can't be edited; recurring also offers "every 2 weeks" and "by weekday".
- Kept although the prototype doesn't show them: editing an entry, group
  management, joining with a link, past goals, goal emails, time-zone search.
- Dropped libraries. Mobile: `@rn-primitives/*`, `tailwindcss-animate`. Web:
  `@tailwindcss/typography`, `@tanstack/router-plugin` (comes with Start),
  `@vitest/coverage-v8`, its own `prettier` (the root has it).
- Seen in the iOS simulator in both modes. Not yet on a phone or on Android.

## Feedback round (2026-12-25)

- Creating anything failed with "Property 'crypto' doesn't exist": Hermes has no
  global `crypto`. Request ids now come from `Platform.randomUUID` (`expo-crypto`).
- Dates: iOS's own wheels with Cancel and Confirm (`DateWheel`).
- Reports: no trend until there is history to compare with (`useHasTrend`); bars
  and donut slices open their amounts; a breakdown row opens Activity on that
  category and those days (the API's `categoryId` / `uncategorized` filters).
- One floating button per page (`Fab`), loading bones, `LoadError` /
  `ErrorScreen`, and error toasts in plain words.
- Card surfaces have a slight gradient (`card-from` / `card-to`). The prototype's
  own file only has shadows, so its strength is a guess.
- Checked in a browser copy of the app (react-native-web, not kept) and, for the
  wheels, gradient, toast and creating a group, in the iOS simulator. Pressing a
  donut slice, dragging the wheels, and Android are not checked natively.

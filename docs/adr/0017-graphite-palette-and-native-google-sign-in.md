# Graphite palette, themed category colours, and Google sign-in from the mobile app

## Status

accepted (2026-12-25). Amends [ADR 0005](./0005-design-system-tokens.md) (the palette) and [ADR 0016](./0016-monorepo-web-and-mobile.md) (mobile Google sign-in). The API side of the sign-in change lives in `../Budget-tracker-api` (`docs/endpoints.md`, `auth.pkce-required`).

## Context

Two decisions came out of designing the mobile app (the claude.ai artifact "Budget mobile — dashboard & reports designs"):

1. **The palette.** The chosen design is "Graphite": neutral greys, a near-black ink and one blue accent. It replaces "paper + teal" on both apps, so the apps look like one product. Two problems came with it:
   - The chart and sidebar tokens were `oklch(...)`, which React Native can't parse.
   - A category stores its colour as a hex value picked from `CATEGORY_COLORS`, and the apps drew that hex as is. Those hexes were tuned for paper + teal. They clash with Graphite and don't change between light and dark.
2. **Google sign-in on the phone.** The API only redirected to http(s) origins on its allow-list, so the app's `budget://` link was refused (`auth.redirect-not-allowed`). ADR 0016 warned about this. Any app can claim a custom scheme, so the one-time code that comes back on that link could be read by another app.

## Decision

### Graphite replaces paper + teal

- `packages/tokens/src/palette.ts` holds the Graphite values for light and dark. Token names don't change (the `paper-*` names are historical and keep their meaning), so no screen changes.
- Every token value is hex or `rgba()`. The chart and sidebar tokens are converted from `oklch`, and a test in `packages/tokens/tests/css.test.ts` rejects `oklch(` so React Native can read every value.
- `primary` is the blue accent: links, progress, selection, focus and charts. On the web it also fills buttons. The mobile app's main buttons are Graphite's near-black ones, the `ink` / `ink-foreground` tokens.
- The two apps share the palette, not the look. The mobile app follows its own Graphite prototype screen by screen (Manrope, borderless cards, chips, bottom sheets, the native date picker); the web keeps its shadcn look. The prototype's extra colours (`segment`, `scrim`, the shadows) are tokens too, used only on mobile.
- `expense` is a Graphite red. `income` stays green.

### A category's stored hex is its identity; a theme token draws it

- Each swatch in `CATEGORY_COLORS` maps to a named token (`CATEGORY_COLOR_TOKENS` in `@budget/domain/constants/categories.constant`, e.g. `#378ADD` → `category-blue`). The palette gives each `category-*` token a value per mode.
- `categoryColorToken(hex)` (`@budget/domain/utils/category-color.util`) finds the token, comparing case-insensitively, and returns `null` for a hex outside the list (an old or hand-edited row).
- The web paints a category with `categoryColor(hex)` (`apps/web/src/shared/utils/category-color.util.ts`). It returns `var(--category-<name>)`, or the stored hex as the fallback. The mobile app reads the same key from `@budget/tokens`.
- Stored data doesn't change. The API keeps validating against the same hex list, and no migration is needed. Recolouring a swatch means editing the palette, not the rows.

### The mobile app signs in with Google through an app link and PKCE (RFC 8252)

- The API accepts `redirectTo` values listed exactly in `Auth:NativeRedirectUris` (`budget://auth/callback`; Expo Go's `exp://…/--/auth/callback` goes in user-secrets in development). Such a value needs a PKCE S256 `codeChallenge` at `GET /v1/auth/google/start`. Without one the API refuses with `auth.pkce-required` (400).
- The one-time code is bound to the challenge. `POST /v1/auth/exchange` then needs `{ code, codeVerifier }`, and a wrong or missing verifier spends the code. The web may send a challenge but doesn't have to.
- On the frontend, `OAuthStart` gets an optional `codeChallenge`, and `IAuthRepository.exchangeOAuthCode` / `AuthService.exchangeOAuthCode` take an optional `codeVerifier`. The mobile app makes the verifier, opens the start URL in an auth session (`expo-web-browser`), reads `?code=` from the returned link and exchanges it.

## Consequences

- One palette file restyles both apps. The `category-*` tokens are part of it, so category colours follow light / dark too.
- Code that draws a category must go through `categoryColor` (web) or the token lookup (mobile), never `colorHex` directly. A raw `colorHex` still compiles, so this is enforced by review, not lint.
- The mobile app can ship Google sign-in in its first slice instead of email only.
- Each environment's API config has to list the app's redirect URIs. A missing entry shows up as `auth.redirect-not-allowed` on the phone.

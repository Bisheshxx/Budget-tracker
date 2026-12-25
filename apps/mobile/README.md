# Budget mobile

The Expo (SDK 58) app. It shares everything below the UI with the web app
through the `@budget/*` packages; see `docs/adr/0016-monorepo-web-and-mobile.md`.

## Run it

From the repo root, with the API running:

```bash
pnpm install
cat > apps/mobile/.env.local <<'ENV'
EXPO_PUBLIC_API_URL=http://<your-mac-lan-ip>:5222
EXPO_PUBLIC_WEB_URL=http://<your-mac-lan-ip>:3000
ENV
pnpm --filter mobile start
```

Open it in Expo Go. A phone can't reach the Mac's `localhost`, so use its LAN
address (`ipconfig getifaddr en0`). The API must listen on that address too;
from `../Budget-tracker-api`:

```bash
dotnet run --project src/BudgetTracker.Api --launch-profile http --urls http://0.0.0.0:5222
```

`EXPO_PUBLIC_WEB_URL` is the web app's address, used in group invite links. For
Google sign-in in Expo Go, add `exp://<your-mac-lan-ip>:8081/--/auth/callback`
to the API's `Auth:NativeRedirectUris` user-secrets.

Searching and filtering Activity needs an API whose transactions list takes
`type` and `q`; an older one ignores them and returns everything.

## Checks

`.github/workflows/mobile.yml` runs these on every pull request that touches the
app or a shared package:

```bash
pnpm exec turbo run lint typecheck test --filter=mobile...
cd apps/mobile && npx expo-doctor && npx expo export --platform ios --platform android
```

## Release

| Profile / channel | For                             | API and web URLs come from   |
| ----------------- | ------------------------------- | ---------------------------- |
| `preview`         | Installing on test phones       | EAS environment `preview`    |
| `production`      | App Store and Play Store builds | EAS environment `production` |

- **New build:** set `version` in `app.json`, then push a matching tag
  (`mobile-v1.0.1`). Or run the **Mobile release** workflow by hand, which can
  also submit a production build to the stores. EAS numbers the builds itself.
- **JavaScript-only fix:** run the **Mobile update** workflow. The update reaches
  only builds with the same runtime version, a fingerprint of the native project.
  After adding a native dependency or changing native config, make a new build.

A release stops if `EXPO_PUBLIC_API_URL` or `EXPO_PUBLIC_WEB_URL` is missing or
isn't `https`
(`scripts/check-release-env.ts`).

### One-time setup

It needs an Expo account; iOS also needs an Apple Developer membership and
Android a Play Console account. Run from `apps/mobile`:

1. Check `ios.bundleIdentifier` and `android.package` in `app.json`. They can't
   change once the app is in a store.
2. `npx eas-cli@latest login`, then `npx eas-cli@latest init` and
   `npx eas-cli@latest update:configure`. These write the project id and update
   URL to `app.json`; commit them, and keep `runtimeVersion` as `fingerprint`.
3. Set the API and web URLs for each environment:

   ```bash
   npx eas-cli@latest env:set production --name EXPO_PUBLIC_API_URL \
     --value https://<api-host> --visibility plaintext
   npx eas-cli@latest env:set production --name EXPO_PUBLIC_WEB_URL \
     --value https://<web-host> --visibility plaintext
   ```

   Repeat with `preview`.

4. Run the first build by hand, `npx eas-cli@latest build --profile preview`, so
   EAS can create the signing credentials. CI can't answer those prompts.
5. Create an access token on expo.dev and save it as the GitHub Actions secret
   `EXPO_TOKEN`.
6. Before submitting to a store: add `ascAppId` under `submit.production.ios` in
   `eas.json`, and give EAS an App Store Connect API key and a Google service
   account key (`npx eas-cli@latest credentials`).
7. List `budget://auth/callback` in the deployed API's
   `Auth:NativeRedirectUris`, or Google sign-in fails in builds.

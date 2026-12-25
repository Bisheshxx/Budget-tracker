import { createApiDataSource } from '@budget/api/api-data-source'
import { createServices } from '@budget/ledger/services'
import * as Crypto from 'expo-crypto'
import * as Linking from 'expo-linking'
import * as SecureStore from 'expo-secure-store'
import Storage from 'expo-sqlite/kv-store'
import * as WebBrowser from 'expo-web-browser'
import type { IDataSource } from '@budget/api/IDataSource'
import type { Services } from '@budget/ledger/services'
import { createAuthSessionBridge } from '@/platform/auth-session'
import { createMobilePlatform } from '@/platform/mobile-platform'
import { createMobilePreferences } from '@/platform/mobile-preferences'

// THE swap point for the mobile app (docs/adr/0011, 0016): its composition
// root, the twin of apps/web/src/composition.ts. The backend is chosen here
// and nowhere else; the services every ledger hook uses are built once and
// handed to <ServicesProvider> in src/app/_layout.tsx.
//
// A phone can't reach the Mac's `localhost`: set EXPO_PUBLIC_API_URL to its
// LAN address (e.g. http://192.168.1.20:5222) in apps/mobile/.env.local.
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5222'

// The web app's address, for the invite links people open to join a group.
export const WEB_URL =
  process.env.EXPO_PUBLIC_WEB_URL || 'http://localhost:3000'

// Where Google sends the user back to: budget://auth/callback in a build,
// an exp://…/--/auth/callback link in Expo Go (list it in the API's
// Auth:NativeRedirectUris). See docs/adr/0017.
export const oauthRedirectUrl = () => Linking.createURL('auth/callback')

// The only page the app opens through the Platform is Google sign-in: it
// runs in an auth session, whose result useGoogleSignIn reads from here.
export const authSession = createAuthSessionBridge(async (url) => {
  const result = await WebBrowser.openAuthSessionAsync(url, oauthRedirectUrl())
  return result.type === 'success' ? result.url : null
})

const dataSource: IDataSource = createApiDataSource({
  baseUrl: API_BASE_URL,
  platform: createMobilePlatform({
    secureStore: SecureStore,
    randomUUID: Crypto.randomUUID,
    openUrl: authSession.openUrl,
  }),
})

export const services: Services = createServices(dataSource, {
  preferences: createMobilePreferences(Storage),
})

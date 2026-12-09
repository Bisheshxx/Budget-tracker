import { dataSource } from '#/data'

// The OAuth consent repository the app uses, taken from the active data
// source. The backend is chosen once, in src/data/index.ts. See docs/adr/0011.
export const oauthConsentRepository = dataSource.oauthConsent

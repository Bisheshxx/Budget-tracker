import { createServices } from '@budget/ledger/services'
import type { Services } from '@budget/ledger/services'
import { dataSource } from '#/data'
import { webPreferences } from '#/platform/web-preferences'

// The web app's composition root (docs/adr/0016): the services every ledger
// hook uses, built once from the data source in src/data/index.ts and handed
// to <ServicesProvider> in __root.tsx. To swap the backend, change the data
// source, not this file. See docs/adr/0011.
export const services: Services = createServices(dataSource, {
  preferences: webPreferences,
})

// Where Google sends the browser back to after sign-in. Read on click, so
// only ever in the browser.
export const oauthRedirectUrl = () => `${window.location.origin}/auth/callback`

import { createApiDataSource } from '@budget/api/api-data-source'
import { createServices } from '@budget/ledger/services'
import type { IDataSource } from '@budget/api/IDataSource'
import type { Services } from '@budget/ledger/services'
import { webPlatform } from '#/platform/web-platform'
import { webPreferences } from '#/platform/web-preferences'

// THE swap point for the web app (docs/adr/0011, 0016): its composition root.
// The backend is chosen here and nowhere else: the repositories live in
// @budget/api and run on the first-party .NET API (ADR 0013), given the
// browser's Platform. The services every ledger hook uses are built once from
// that data source and handed to <ServicesProvider> in __root.tsx. To add a
// backend, implement the @budget/api ports, add a create<Backend>DataSource()
// factory, and call it here.
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5222'

const dataSource: IDataSource = createApiDataSource({
  baseUrl: API_BASE_URL,
  platform: webPlatform,
})

export const services: Services = createServices(dataSource, {
  preferences: webPreferences,
})

// Where Google sends the browser back to after sign-in. Read on click, so
// only ever in the browser.
export const oauthRedirectUrl = () => `${window.location.origin}/auth/callback`

import { createApiDataSource } from '@budget/api/api-data-source'
import type { IDataSource } from '@budget/api/IDataSource'
import { webPlatform } from '#/platform/web-platform'

// THE swap point for the web app's backend: its composition root for data.
// Every `#/data/<feature>` module hands out a repository from this one object,
// and nothing else in the web app names a concrete implementation. The
// repositories live in @budget/api and run on the first-party .NET API
// (ADR 0013), given the browser's Platform (ADR 0016).
// See docs/adr/0001 and docs/adr/0011.
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5222'

export const dataSource: IDataSource = createApiDataSource({
  baseUrl: API_BASE_URL,
  platform: webPlatform,
})

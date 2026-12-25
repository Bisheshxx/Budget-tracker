import { ApiAuthRepository } from './auth/api-auth-repository'
import { ApiCategoryRepository } from './categories/api-categories-repository'
import { ApiGoalRepository } from './goals/api-goals-repository'
import { ApiHouseholdRepository } from './households/api-households-repository'
import { ApiOAuthConsentRepository } from './oauth/api-oauth-consent-repository'
import { ApiProfileRepository } from './profile/api-profile-repository'
import { ApiRealtimeRepository } from './realtime/api-realtime-repository'
import { ApiRecurringTransactionRepository } from './recurring/api-recurring-transaction-repository'
import { ApiReportRepository } from './reports/api-reports-repository'
import { ApiTransactionRepository } from './transactions/api-transactions-repository'
import { createApiClient } from './api/api-client'
import { ApiSession } from './api/api-session'
import type { IDataSource } from './IDataSource'
import type { Platform } from './platform'

export interface ApiDataSourceOptions {
  /** The API's origin, e.g. `https://api.example.com`. */
  baseUrl: string
  /** What this device provides: token storage, locks, SSE, URL opening. */
  platform: Platform
}

// Builds the repository family for the first-party .NET API (ADR 0013). One
// session (tokens, refresh, auth events) and one typed client are shared by
// every repository. Each app calls this once, in its composition root, with
// its own Platform (ADR 0016).
export function createApiDataSource({
  baseUrl: rawBaseUrl,
  platform,
}: ApiDataSourceOptions): IDataSource {
  const baseUrl = rawBaseUrl.replace(/\/+$/, '')
  const session = new ApiSession({ baseUrl, platform })
  const client = createApiClient(session, {
    baseUrl,
    randomUUID: platform.randomUUID,
  })
  return {
    auth: new ApiAuthRepository(client, session, baseUrl, platform.openUrl),
    categories: new ApiCategoryRepository(client),
    goals: new ApiGoalRepository(client),
    households: new ApiHouseholdRepository(client),
    oauthConsent: new ApiOAuthConsentRepository(client),
    profile: new ApiProfileRepository(client),
    realtime: new ApiRealtimeRepository(
      session,
      baseUrl,
      platform.openEventStream,
    ),
    recurring: new ApiRecurringTransactionRepository(client),
    reports: new ApiReportRepository(client),
    transactions: new ApiTransactionRepository(client),
  }
}

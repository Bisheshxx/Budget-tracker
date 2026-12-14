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
import { API_BASE_URL, createApiClient } from './api/api-client'
import { ApiSession } from './api/api-session'
import type { IDataSource } from './IDataSource'

// Builds the repository family for the first-party .NET API (ADR 0013). One
// session (tokens, refresh, auth events) and one typed client are shared by
// every repository.
export function createApiDataSource(): IDataSource {
  const session = new ApiSession({ baseUrl: API_BASE_URL })
  const client = createApiClient(session)
  return {
    auth: new ApiAuthRepository(client, session, API_BASE_URL),
    categories: new ApiCategoryRepository(client),
    goals: new ApiGoalRepository(client),
    households: new ApiHouseholdRepository(client),
    oauthConsent: new ApiOAuthConsentRepository(client),
    profile: new ApiProfileRepository(client),
    realtime: new ApiRealtimeRepository(session, API_BASE_URL),
    recurring: new ApiRecurringTransactionRepository(client),
    reports: new ApiReportRepository(client),
    transactions: new ApiTransactionRepository(client),
  }
}

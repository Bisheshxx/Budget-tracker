import type { IAuthRepository } from './auth/IAuthRepository'
import type { ICategoryRepository } from './categories/ICategoryRepository'
import type { IHouseholdRepository } from './households/IHouseholdRepository'
import type { IOAuthConsentRepository } from './oauth/IOAuthConsentRepository'
import type { IProfileRepository } from './profile/IProfileRepository'
import type { IRealtimeRepository } from './realtime/IRealtimeRepository'
import type { IRecurringTransactionRepository } from './recurring/IRecurringTransactionRepository'
import type { IReportRepository } from './reports/IReportRepository'
import type { ITransactionRepository } from './transactions/ITransactionRepository'

// The whole backend, as the app sees it: one repository per data domain. A
// backend is "supported" when it has a factory that returns this (an Abstract
// Factory — see docs/adr/0011). `createApiDataSource` (the .NET API) is the
// active one; `createSupabaseDataSource` remains until Supabase is removed.
// `#/data` picks between them.
export interface IDataSource {
  auth: IAuthRepository
  categories: ICategoryRepository
  households: IHouseholdRepository
  oauthConsent: IOAuthConsentRepository
  profile: IProfileRepository
  realtime: IRealtimeRepository
  recurring: IRecurringTransactionRepository
  reports: IReportRepository
  transactions: ITransactionRepository
}

import { SupabaseAuthRepository } from './auth/supabase-auth-repository'
import { SupabaseCategoryRepository } from './categories/supabase-categories-repository'
import { SupabaseHouseholdRepository } from './households/supabase-households-repository'
import { SupabaseProfileRepository } from './profile/supabase-profile-repository'
import { SupabaseRecurringTransactionRepository } from './recurring/supabase-recurring-transaction-repository'
import { SupabaseReportRepository } from './reports/supabase-reports-repository'
import { SupabaseTransactionRepository } from './transactions/supabase-transactions-repository'
import { DataError } from './data-error'
import type { IDataSource } from './IDataSource'

// Builds the full Supabase-backed repository family. The report repository
// derives from the transaction repository client-side, so the two share one
// instance. See docs/adr/0011.
export function createSupabaseDataSource(): IDataSource {
  const transactions = new SupabaseTransactionRepository()
  return {
    auth: new SupabaseAuthRepository(),
    categories: new SupabaseCategoryRepository(),
    households: new SupabaseHouseholdRepository(),
    // The OAuth server (Claude over MCP) exists only in the .NET API.
    oauthConsent: {
      getAuthorization: () => Promise.reject(oauthUnsupported()),
      decide: () => Promise.reject(oauthUnsupported()),
    },
    profile: new SupabaseProfileRepository(),
    // Never built on Supabase; refetch-on-focus covered staleness there.
    realtime: { subscribe: () => () => undefined },
    recurring: new SupabaseRecurringTransactionRepository(),
    reports: new SupabaseReportRepository(transactions),
    transactions,
  }
}

function oauthUnsupported(): DataError {
  return new DataError(
    'unknown',
    'Connecting apps is not available on this backend.',
  )
}

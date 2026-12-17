import { AuthService } from './auth/auth-service'
import { OAuthConsentService } from './auth/oauth-consent-service'
import { CategoryService } from './categories/category-service'
import { GoalService } from './goals/goal-service'
import { HouseholdService } from './households/household-service'
import { ProfileService } from './profile/profile-service'
import { RecurringService } from './recurring/recurring-service'
import { ReportService } from './reports/report-service'
import { TransactionService } from './transactions/transaction-service'
import type { IDataSource } from '@budget/api/IDataSource'
import type { IRealtimeRepository } from '@budget/api/realtime/IRealtimeRepository'
import type { DevicePreferences } from './preferences'

// Every service the ledger hooks use, built from one data source. Each app's
// composition root (apps/<app>/src/composition.ts) calls this once and hands
// the result to <ServicesProvider>; hooks take services from useServices(),
// never from a module singleton. See docs/adr/0016.
export interface Services {
  auth: AuthService
  /** The consent step of the API's OAuth server (Claude over MCP). */
  oauthConsent: OAuthConsentService
  profile: ProfileService
  households: HouseholdService
  categories: CategoryService
  transactions: TransactionService
  reports: ReportService
  recurring: RecurringService
  goals: GoalService
  /**
   * Other members' changes, as hints. No rules to hold, so hooks use the
   * repository directly.
   */
  realtime: IRealtimeRepository
  /** This device's small UI settings (e.g. the active Household). */
  preferences: DevicePreferences
}

/** What the app supplies besides its data source. */
export interface Device {
  preferences: DevicePreferences
}

export function createServices(
  dataSource: IDataSource,
  device: Device,
): Services {
  return {
    auth: new AuthService(dataSource.auth),
    oauthConsent: new OAuthConsentService(dataSource.oauthConsent),
    profile: new ProfileService(dataSource.profile),
    households: new HouseholdService(dataSource.households),
    categories: new CategoryService(dataSource.categories),
    transactions: new TransactionService(dataSource.transactions),
    reports: new ReportService(dataSource.reports),
    recurring: new RecurringService(dataSource.recurring),
    goals: new GoalService(dataSource.goals),
    realtime: dataSource.realtime,
    preferences: device.preferences,
  }
}

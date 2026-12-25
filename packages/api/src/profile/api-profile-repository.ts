import { num } from '../api/api-wire'
import { isDataError } from '../data-error'
import { unwrap } from '../api/api-error'
import type { ApiClient } from '../api/api-client'
import type { components } from '../api/schema'
import type { IProfileRepository } from './IProfileRepository'
import type {
  ProfileUpdate,
  UserProfile,
} from '@budget/domain/types/user-profile.type'

type ProfileResponse = components['schemas']['UserProfileResponse']

function toProfile(row: ProfileResponse): UserProfile {
  return {
    id: row.id,
    authUserId: row.authUserId,
    displayName: row.displayName,
    email: row.email,
    avatarUrl: row.avatarUrl,
    currency: row.currency,
    budgetPeriodStartDay: num(row.budgetPeriodStartDay),
    monthlyBudgetTargetCents: num(row.monthlyBudgetTargetCents),
    onboardingCompletedAt: row.onboardingCompletedAt,
    goalEmailsEnabled: row.goalEmailsEnabled,
  }
}

// IProfileRepository against the .NET API (ADR 0013): the profile is always
// the caller's own, taken from the token.
export class ApiProfileRepository implements IProfileRepository {
  constructor(private readonly client: ApiClient) {}

  async getMine(): Promise<UserProfile | null> {
    try {
      return toProfile(await unwrap(this.client.GET('/v1/profile')))
    } catch (err) {
      if (isDataError(err) && err.code === 'not-found') return null
      throw err
    }
  }

  // The server stamps onboardingCompletedAt itself; any non-null value here
  // only says "onboarding is done".
  async update(patch: ProfileUpdate): Promise<UserProfile> {
    return toProfile(
      await unwrap(this.client.PATCH('/v1/profile', { body: patch })),
    )
  }
}

import { parseOrThrow } from '@budget/domain/utils/validation.util'
import { onboardingSchema } from './profile.schema'
import { toCents } from '@budget/domain/lib/money'
import type { OnboardingInput } from './profile.schema'
import type { UserProfile } from '@budget/domain/types/user-profile.type'
import type { IProfileRepository } from '@budget/api/profile/IProfileRepository'

// Thin service over the profile repository. Holds the app-level rules for
// Onboarding (validation + the "onboarded" invariant) so UI stays declarative.
// Inject a fake IProfileRepository in tests. The profile is always the signed-in
// user's own (the backend takes who from the token). See ADR 0001.
export class ProfileService {
  constructor(private readonly repo: IProfileRepository) {}

  getProfile(): Promise<UserProfile | null> {
    return this.repo.getMine()
  }

  /** A user is onboarded once `onboarding_completed_at` has been stamped. */
  isOnboarded(profile: UserProfile | null): boolean {
    return profile != null && profile.onboardingCompletedAt != null
  }

  // Completing Onboarding asks the backend to stamp `onboardingCompletedAt` (the
  // marker: any non-null value; the server records its own time) plus the
  // required Period config and any optional fields (display name included), then
  // returns the saved profile. Display name is optional — a skipped name persists
  // as null without blocking completion.
  async completeOnboarding(input: OnboardingInput): Promise<UserProfile> {
    const v = parseOrThrow(onboardingSchema, input)

    return this.repo.update({
      displayName: v.displayName?.trim() || null,
      currency: v.currency,
      budgetPeriodStartDay: v.budgetPeriodStartDay,
      monthlyBudgetTargetCents:
        v.monthlyBudgetTarget != null ? toCents(v.monthlyBudgetTarget) : 0,
      onboardingCompletedAt: new Date().toISOString(),
    })
  }

  // Settings edits an already-onboarded profile, so it reuses the same validation
  // (onboardingSchema) but must NOT re-stamp the onboarded marker — it reads the
  // current row and writes back its existing onboarding_completed_at unchanged.
  // Every consumer reads these fields via useProfile, so refreshing that query
  // after this write propagates currency / Period settings app-wide.
  async updateProfile(input: OnboardingInput): Promise<UserProfile> {
    const v = parseOrThrow(onboardingSchema, input)

    const current = await this.repo.getMine()
    if (!current) {
      throw new Error('No profile to update')
    }

    return this.repo.update({
      displayName: v.displayName?.trim() || null,
      currency: v.currency,
      budgetPeriodStartDay: v.budgetPeriodStartDay,
      monthlyBudgetTargetCents:
        v.monthlyBudgetTarget != null ? toCents(v.monthlyBudgetTarget) : 0,
      // Preserve the marker — Settings never un-onboards or re-stamps.
      onboardingCompletedAt: current.onboardingCompletedAt,
    })
  }

  // The Goals email switch (docs/adr/0015). The API's profile update replaces
  // the editable fields, so the rest are written back as they are.
  async setGoalEmails(enabled: boolean): Promise<UserProfile> {
    const current = await this.repo.getMine()
    if (!current) {
      throw new Error('No profile to update')
    }

    return this.repo.update({
      displayName: current.displayName,
      currency: current.currency,
      budgetPeriodStartDay: current.budgetPeriodStartDay,
      monthlyBudgetTargetCents: current.monthlyBudgetTargetCents,
      onboardingCompletedAt: current.onboardingCompletedAt,
      goalEmailsEnabled: enabled,
    })
  }
}

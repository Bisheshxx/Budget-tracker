// Domain types for the user profile — read by every feature (transactions,
// categories, recurring, reports) for currency/Period settings, so it lives in
// shared rather than the profile feature alone. The persistence port lives in
// @budget/api/profile/IProfileRepository. See docs/adr/0004 and docs/adr/0009.

export interface UserProfile {
  id: string
  authUserId: string
  /** Optional, editable later in Settings — no longer the onboarded marker. */
  displayName: string | null
  /** Mirrored from auth.users on signup by the handle_new_user trigger. */
  email: string | null
  /** From the OAuth provider's metadata on signup; null for email signups. */
  avatarUrl: string | null
  currency: string
  /** Anchors the monthly Period (1–28). */
  budgetPeriodStartDay: number
  /** Hidden/deprecated Budget Target, stored as integer cents for future reuse. */
  monthlyBudgetTargetCents: number
  /** Null until Onboarding is completed — the canonical "onboarded" marker. */
  onboardingCompletedAt: string | null
  /** Opt-in: email the user once per met Goal (docs/adr/0015). Off by default. */
  goalEmailsEnabled: boolean
}

// The fields Onboarding (and later Settings) writes. Money is in cents.
export interface ProfileUpdate {
  displayName: string | null
  currency: string
  budgetPeriodStartDay: number
  monthlyBudgetTargetCents: number
  onboardingCompletedAt: string | null
  /** Left out, the saved setting is kept. */
  goalEmailsEnabled?: boolean
}

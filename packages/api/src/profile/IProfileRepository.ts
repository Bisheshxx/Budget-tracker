import type {
  ProfileUpdate,
  UserProfile,
} from '@budget/domain/types/user-profile.type'

// The profile persistence port. The profile is always the signed-in user's
// own: the backend takes who that is from the token, so nothing here names a
// user. Services depend on THIS, never on a backend SDK. See docs/adr/0001,
// docs/adr/0004 and docs/adr/0013.
export interface IProfileRepository {
  /** The signed-in user's profile, or null if none exists yet. */
  getMine: () => Promise<UserProfile | null>
  /**
   * Save the profile and return it. A non-null `onboardingCompletedAt` asks
   * the backend to mark Onboarding complete (it stamps the time); null never
   * un-onboards.
   */
  update: (patch: ProfileUpdate) => Promise<UserProfile>
}

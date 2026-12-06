import { supabase } from '#/lib/supabase'
import type { Database } from '#/lib/database.types'
import type {
  ProfileUpdate,
  UserProfile,
} from '#/shared/types/user-profile.type'
import { toDataError } from '#/data/supabase-error'
import { currentAuthUserId } from '#/data/supabase-session'
import type { IProfileRepository } from './IProfileRepository'

type ProfileRow = Database['public']['Tables']['user_profiles']['Row']

// Map the snake_case DB row to the camelCase domain type so the rest of the app
// never sees the storage shape (mirrors SupabaseAuthRepository's toAuthSession).
function toUserProfile(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    authUserId: row.auth_user_id,
    displayName: row.display_name,
    email: row.email,
    avatarUrl: row.avatar_url,
    currency: row.currency,
    budgetPeriodStartDay: row.budget_period_start_day,
    monthlyBudgetTargetCents: row.monthly_budget_target,
    onboardingCompletedAt: row.onboarding_completed_at,
  }
}

export class SupabaseProfileRepository implements IProfileRepository {
  async getMine(): Promise<UserProfile | null> {
    const authUserId = await currentAuthUserId()
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('auth_user_id', authUserId)
      .maybeSingle()
    if (error) throw toDataError(error)
    return data ? toUserProfile(data) : null
  }

  async update(patch: ProfileUpdate): Promise<UserProfile> {
    const authUserId = await currentAuthUserId()
    const dbPatch: Database['public']['Tables']['user_profiles']['Update'] = {
      display_name: patch.displayName,
      currency: patch.currency,
      budget_period_start_day: patch.budgetPeriodStartDay,
      monthly_budget_target: patch.monthlyBudgetTargetCents,
      onboarding_completed_at: patch.onboardingCompletedAt,
    }
    const { data, error } = await supabase
      .from('user_profiles')
      .update(dbPatch)
      .eq('auth_user_id', authUserId)
      .select('*')
      .single()
    if (error) throw toDataError(error)
    return toUserProfile(data)
  }
}

import { supabase } from '#/lib/supabase'
import { DataError } from './data-error'
import { toDataError } from './supabase-error'

// Who is signed in, for the Supabase adapters only. The ports no longer pass a
// user id (the API takes it from the token), but Supabase's expand-phase
// schema still requires `user_id` on ledger rows, so the adapters look it up
// here. Deleted with the Supabase adapter (ADR 0013).

export async function currentAuthUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser()
  // No session comes back as an AuthSessionMissingError (status 400, no
  // code), which toDataError would read as `invalid`: it means signed out.
  if (error?.name === 'AuthSessionMissingError') {
    throw new DataError('unauthenticated', 'You are not signed in.', {
      cause: error,
    })
  }
  if (error) throw toDataError(error)
  return data.user.id
}

/** The signed-in user's `user_profiles.id` (not the auth user id). */
export async function currentProfileId(): Promise<string> {
  const authUserId = await currentAuthUserId()
  const { data, error } = await supabase
    .from('user_profiles')
    .select('id')
    .eq('auth_user_id', authUserId)
    .single()
  if (error) throw toDataError(error)
  return data.id
}

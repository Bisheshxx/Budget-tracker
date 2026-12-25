import { useProfile } from '@budget/ledger/profile/use-profile'
import { ProfileForm } from '@/features/profile/components/ProfileForm'
import { Screen } from '@/shared/components/Screen'

export default function ProfileScreen() {
  const { profile } = useProfile()
  return (
    <Screen title="Your profile" back>
      {profile ? <ProfileForm profile={profile} /> : null}
    </Screen>
  )
}

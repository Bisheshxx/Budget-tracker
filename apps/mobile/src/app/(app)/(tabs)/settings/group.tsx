import { useHouseholds } from '@budget/ledger/households/use-households'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { useServices } from '@budget/ledger/services-context'
import { router } from 'expo-router'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import { GroupInvites } from '@/features/households/components/GroupInvites'
import { GroupMembers } from '@/features/households/components/GroupMembers'
import { GroupSettings } from '@/features/households/components/GroupSettings'
import { Screen } from '@/shared/components/Screen'
import { ScreenHeader } from '@/shared/components/ScreenHeader'
import { SectionTitle } from '@/shared/components/SectionTitle'

// The active group: its people, invite links, and (for its Admin) settings.
export default function GroupScreen() {
  const { households: householdService } = useServices()
  const { active } = useHouseholds()
  const { profile } = useProfile()

  if (!active || active.isPersonal || !profile) {
    return (
      <Screen>
        <ScreenHeader title="Group" back />
        <Text variant="muted">
          You're in your personal ledger, which only you can see. Switch to a
          group in Settings to manage it.
        </Text>
      </Screen>
    )
  }

  // Sections are keyed by Household, so switching never carries one group's
  // open sheet over to another.
  return (
    <Screen>
      <ScreenHeader title={active.name} back />
      <View className="gap-2.5">
        <SectionTitle small title="Members" />
        <GroupMembers
          key={active.id}
          household={active}
          profileId={profile.id}
          onLeft={() => router.back()}
        />
      </View>
      {householdService.canInvite(active) ? (
        <View className="gap-2.5">
          <SectionTitle small title="Invites" />
          <GroupInvites key={active.id} householdId={active.id} />
        </View>
      ) : null}
      {active.role === 'admin' ? (
        <GroupSettings key={active.id} household={active} />
      ) : null}
    </Screen>
  )
}

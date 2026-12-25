import { useHouseholds } from '@budget/ledger/households/use-households'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { useServices } from '@budget/ledger/services-context'
import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import type { Household } from '@budget/domain/types/household.type'
import { Text } from '@/components/ui/text'
import { GroupInvites } from '@/features/households/components/GroupInvites'
import { GroupMembers } from '@/features/households/components/GroupMembers'
import { GroupSettings } from '@/features/households/components/GroupSettings'
import { HouseholdSheet } from '@/features/households/components/HouseholdSheet'
import { Fab } from '@/shared/components/Fab'
import { Screen } from '@/shared/components/Screen'
import { ScreenHeader } from '@/shared/components/ScreenHeader'
import { SectionTitle } from '@/shared/components/SectionTitle'

// The active group: its people, invite links, and (for its Admin) settings.
export default function GroupScreen() {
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

  // Keyed by Household, so switching never carries one group's open sheet
  // over to another.
  return <Group key={active.id} group={active} profileId={profile.id} />
}

function Group({ group, profileId }: { group: Household; profileId: string }) {
  const canInvite = useServices().households.canInvite(group)
  const [inviting, setInviting] = useState(false)
  return (
    <Screen
      fab={
        canInvite ? (
          <Fab label="Invite people" onPress={() => setInviting(true)} />
        ) : null
      }
    >
      <ScreenHeader title={group.name} back />
      <View className="gap-2.5">
        <SectionTitle small title="Members" />
        <GroupMembers
          household={group}
          profileId={profileId}
          onLeft={() => router.back()}
        />
      </View>
      {canInvite ? <GroupInvites householdId={group.id} /> : null}
      {group.role === 'admin' ? <GroupSettings household={group} /> : null}
      <HouseholdSheet
        open={inviting ? 'invite' : null}
        onClose={() => setInviting(false)}
      />
    </Screen>
  )
}

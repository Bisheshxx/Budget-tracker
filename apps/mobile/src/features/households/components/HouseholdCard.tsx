import { useHouseholdMembers } from '@budget/ledger/households/use-household-members'
import { useServices } from '@budget/ledger/services-context'
import { useState } from 'react'
import { View } from 'react-native'
import type { Household } from '@budget/domain/types/household.type'
import type { UserProfile } from '@budget/domain/types/user-profile.type'
import type { HouseholdView } from '@/features/households/components/HouseholdSheet'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { HouseholdSheet } from '@/features/households/components/HouseholdSheet'
import { MemberRow } from '@/features/households/components/MemberRow'
import { householdBlurb } from '@/features/households/utils/household-text.util'
import { Icon } from '@/shared/components/Icon'
import { IconCircle } from '@/shared/components/IconCircle'
import { ListRow } from '@/shared/components/ListRow'
import { SectionTitle } from '@/shared/components/SectionTitle'

/** Settings' Household section: the active one, who is in it, and switching. */
export function HouseholdCard({
  household,
  profile,
  onManage,
}: {
  household: Household
  profile: UserProfile
  /** Opens the group's own screen. */
  onManage: () => void
}) {
  const [sheet, setSheet] = useState<HouseholdView | null>(null)
  const isGroup = !household.isPersonal
  const members = useHouseholdMembers(household.id)

  return (
    <View className="gap-2.5">
      <SectionTitle
        small
        title="Household"
        action="Switch"
        onAction={() => setSheet('list')}
      />
      <Card className="px-4 py-1">
        <ListRow
          leading={
            <IconCircle>
              <Icon name="users" strokeWidth={1.8} />
            </IconCircle>
          }
          title={household.name}
          titleClassName="font-bold"
          subtitle={householdBlurb(household, members.data?.length)}
          trailing={
            isGroup ? (
              <Icon name="chevron-right" size={18} tone="muted-foreground" />
            ) : null
          }
          divider
          onPress={isGroup ? onManage : undefined}
        />
        {isGroup ? (
          members.data?.map((member) => (
            <MemberRow
              key={member.profileId}
              member={member}
              isMe={member.profileId === profile.id}
            />
          ))
        ) : (
          <MemberRow
            member={{ displayName: profile.displayName, role: 'admin' }}
            isMe={false}
            role="Owner"
          />
        )}
      </Card>
      <HouseholdAction household={household} onOpen={setSheet} />
      <HouseholdSheet open={sheet} onClose={() => setSheet(null)} />
    </View>
  )
}

function HouseholdAction({
  household,
  onOpen,
}: {
  household: Household
  onOpen: (view: HouseholdView) => void
}) {
  const { households: householdService } = useServices()
  if (household.isPersonal) {
    return (
      <Button variant="outline" onPress={() => onOpen('create')}>
        <Text>Create a group</Text>
      </Button>
    )
  }
  if (!householdService.canInvite(household)) return null
  return (
    <Button variant="outline" onPress={() => onOpen('invite')}>
      <Text>Invite people</Text>
    </Button>
  )
}

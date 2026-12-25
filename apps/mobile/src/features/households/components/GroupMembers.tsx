import {
  memberActionCopy,
  memberName,
} from '@budget/ledger/households/member-action.util'
import {
  useHouseholdMembers,
  useMembershipMutations,
} from '@budget/ledger/households/use-household-members'
import { View } from 'react-native'
import type { MemberAction } from '@budget/ledger/households/member-action.util'
import type { HouseholdMember } from '@budget/domain/types/household-member.type'
import type { Household } from '@budget/domain/types/household.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { confirmAction } from '@/lib/dialogs'

// Who is in the group. The Admin can remove people or hand the role over;
// anyone can leave. Every change is confirmed first.
export function GroupMembers({
  household,
  profileId,
  onLeft,
}: {
  household: Household
  profileId: string
  onLeft: () => void
}) {
  const members = useHouseholdMembers(household.id)
  const { remove, transferAdmin, leave } = useMembershipMutations(household.id)
  const list = members.data ?? []
  const isLastMember = list.length <= 1

  const run = async (action: MemberAction) => {
    if (action.kind === 'remove') {
      await remove.mutateAsync(action.member.profileId)
    } else if (action.kind === 'transfer') {
      await transferAdmin.mutateAsync(action.member.profileId)
    } else {
      await leave.mutateAsync(isLastMember)
      onLeft()
    }
  }
  const ask = (action: MemberAction) =>
    confirmAction({
      ...memberActionCopy(action, household, isLastMember),
      destructive: action.kind !== 'transfer',
      failure: 'Could not update the group',
      run: () => run(action),
    })

  return (
    <View className="gap-5">
      {members.isError ? (
        <Text className="text-sm text-destructive">
          Could not load the members.
        </Text>
      ) : null}
      {list.map((member) => (
        <MemberRow
          key={member.profileId}
          member={member}
          isMe={member.profileId === profileId}
          canManage={
            household.role === 'admin' && member.profileId !== profileId
          }
          onAsk={ask}
        />
      ))}
      {/* Whether this deletes the group depends on the list, so wait for it. */}
      <Button
        variant="outline"
        disabled={!members.isSuccess}
        onPress={() => ask({ kind: 'leave' })}
      >
        <Text className="text-destructive">Leave group</Text>
      </Button>
    </View>
  )
}

function MemberRow({
  member,
  isMe,
  canManage,
  onAsk,
}: {
  member: HouseholdMember
  isMe: boolean
  canManage: boolean
  onAsk: (action: MemberAction) => void
}) {
  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between gap-3">
        <Text className="flex-1" numberOfLines={1}>
          {memberName(member)}
          {isMe ? ' (you)' : ''}
        </Text>
        <Text variant="muted">
          {member.role === 'admin' ? 'Admin' : 'Contributor'}
        </Text>
      </View>
      {canManage ? (
        <View className="flex-row gap-2">
          <Button
            variant="secondary"
            size="sm"
            onPress={() => onAsk({ kind: 'transfer', member })}
          >
            <Text>Make admin</Text>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onPress={() => onAsk({ kind: 'remove', member })}
          >
            <Text className="text-destructive">Remove</Text>
          </Button>
        </View>
      ) : null}
    </View>
  )
}

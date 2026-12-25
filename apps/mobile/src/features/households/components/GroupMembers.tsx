import {
  memberActionCopy,
  memberName,
} from '@budget/ledger/households/member-action.util'
import {
  useHouseholdMembers,
  useMembershipMutations,
} from '@budget/ledger/households/use-household-members'
import { useState } from 'react'
import type { MemberAction } from '@budget/ledger/households/member-action.util'
import type { HouseholdMember } from '@budget/domain/types/household-member.type'
import type { Household } from '@budget/domain/types/household.type'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { MemberRow } from '@/features/households/components/MemberRow'
import { confirmAction } from '@/lib/dialogs'
import { LoadError } from '@/shared/components/ErrorState'
import { SkeletonRows } from '@/shared/components/Skeleton'
import { Sheet, SheetHeader, useCloseSheet } from '@/shared/components/Sheet'

type Ask = (action: MemberAction, done?: () => void) => void

// Who is in the group. The Admin can open someone to remove them or hand the
// role over; anyone can leave. Every change is confirmed first.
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
  const [open, setOpen] = useState<HouseholdMember | null>(null)
  const list = members.data ?? []
  const isLastMember = list.length <= 1
  const isAdmin = household.role === 'admin'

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
  const ask: Ask = (action, done) =>
    confirmAction({
      ...memberActionCopy(action, household, isLastMember),
      destructive: action.kind !== 'transfer',
      failure: 'Could not update the group',
      run: async () => {
        await run(action)
        done?.()
      },
    })

  return (
    <>
      {members.isLoading ? <SkeletonRows count={2} /> : null}
      {members.isError && list.length === 0 ? <LoadError /> : null}
      {list.length > 0 ? (
        <Card className="px-4 py-1">
          {list.map((member) => {
            const isMe = member.profileId === profileId
            return (
              <MemberRow
                key={member.profileId}
                member={member}
                isMe={isMe}
                onPress={isAdmin && !isMe ? () => setOpen(member) : undefined}
              />
            )
          })}
        </Card>
      ) : null}
      {/* Whether this deletes the group depends on the list, so wait for it. */}
      <Button
        variant="outline"
        disabled={!members.isSuccess}
        onPress={() => ask({ kind: 'leave' })}
      >
        <Text className="text-expense">Leave group</Text>
      </Button>
      <Sheet
        open={open !== null}
        label="Group member"
        onClose={() => setOpen(null)}
      >
        {open ? <MemberActions member={open} ask={ask} /> : null}
      </Sheet>
    </>
  )
}

function MemberActions({ member, ask }: { member: HouseholdMember; ask: Ask }) {
  const close = useCloseSheet()
  return (
    <>
      <SheetHeader title={memberName(member)} />
      <Button
        variant="outline"
        onPress={() => ask({ kind: 'transfer', member }, close)}
      >
        <Text>Make admin</Text>
      </Button>
      <Button
        variant="outline"
        onPress={() => ask({ kind: 'remove', member }, close)}
      >
        <Text className="text-expense">Remove from the group</Text>
      </Button>
    </>
  )
}

import { formatMomentDate } from '@budget/ledger/households/invite.util'
import { useHouseholdInvites } from '@budget/ledger/households/use-household-invites'
import { useState } from 'react'
import type { PendingInvite } from '@budget/domain/types/household-member.type'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { HouseholdSheet } from '@/features/households/components/HouseholdSheet'
import { confirmAction } from '@/lib/dialogs'
import { FormError } from '@/shared/components/FormError'
import { Icon } from '@/shared/components/Icon'
import { IconCircle } from '@/shared/components/IconCircle'
import { ListRow } from '@/shared/components/ListRow'

/** A group's unused invite links, and making another. */
export function GroupInvites({ householdId }: { householdId: string }) {
  const { pending, revoke } = useHouseholdInvites(householdId)
  const [inviting, setInviting] = useState(false)
  const invites = pending.data ?? []

  const askRevoke = (invite: PendingInvite) =>
    confirmAction({
      title: 'Revoke this invite?',
      description: 'Its link stops working.',
      confirm: 'Revoke',
      failure: 'Could not revoke the invite',
      run: () => revoke.mutateAsync(invite.id),
    })

  return (
    <>
      {pending.isError ? (
        <FormError message="Could not load the invites." />
      ) : null}
      {invites.length > 0 ? (
        <Card className="px-4 py-1">
          {invites.map((invite, index) => (
            <ListRow
              key={invite.id}
              leading={
                <IconCircle>
                  <Icon name="link" strokeWidth={1.8} />
                </IconCircle>
              }
              title="Unused link"
              subtitle={`Expires on ${formatMomentDate(invite.expiresAt)}`}
              trailing={
                <Button
                  variant="ghost"
                  hitSlop={8}
                  onPress={() => askRevoke(invite)}
                >
                  <Text>Revoke</Text>
                </Button>
              }
              divider={index < invites.length - 1}
            />
          ))}
        </Card>
      ) : null}
      <Button variant="outline" onPress={() => setInviting(true)}>
        <Text>Invite people</Text>
      </Button>
      <HouseholdSheet
        open={inviting ? 'invite' : null}
        onClose={() => setInviting(false)}
      />
    </>
  )
}

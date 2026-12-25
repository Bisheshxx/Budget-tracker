import { formatMomentDate } from '@budget/ledger/households/invite.util'
import { useHouseholdInvites } from '@budget/ledger/households/use-household-invites'
import { View } from 'react-native'
import type { PendingInvite } from '@budget/domain/types/household-member.type'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { confirmAction } from '@/lib/dialogs'
import { Icon } from '@/shared/components/Icon'
import { IconCircle } from '@/shared/components/IconCircle'
import { ListRow } from '@/shared/components/ListRow'
import { SectionTitle } from '@/shared/components/SectionTitle'

/** A group's unused invite links. */
export function GroupInvites({ householdId }: { householdId: string }) {
  const { pending, revoke } = useHouseholdInvites(householdId)
  const invites = pending.data ?? []

  const askRevoke = (invite: PendingInvite) =>
    confirmAction({
      title: 'Revoke this invite?',
      description: 'Its link stops working.',
      confirm: 'Revoke',
      failure: 'Could not revoke the invite',
      run: () => revoke.mutateAsync(invite.id),
    })

  // None is the usual state; the screen's button makes one.
  if (invites.length === 0) return null
  return (
    <View className="gap-2.5">
      <SectionTitle small title="Invites" />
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
    </View>
  )
}

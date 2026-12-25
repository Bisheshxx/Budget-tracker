import {
  formatMomentDate,
  inviteUrl,
} from '@budget/ledger/households/invite.util'
import { useHouseholdInvites } from '@budget/ledger/households/use-household-invites'
import { useState } from 'react'
import { Share, View } from 'react-native'
import type {
  CreatedInvite,
  PendingInvite,
} from '@budget/domain/types/household-member.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { WEB_URL } from '@/composition'
import { alertError, confirmAction } from '@/lib/dialogs'

// Invite links for a group. Only a link's hash is stored, so the link itself
// is shown once, right after it is made.
export function GroupInvites({ householdId }: { householdId: string }) {
  const { pending, create, revoke } = useHouseholdInvites(householdId)
  const [created, setCreated] = useState<CreatedInvite | null>(null)
  const link = created ? inviteUrl(WEB_URL, created.token) : ''

  const createLink = async () => {
    try {
      setCreated(await create.mutateAsync())
    } catch (err) {
      alertError(err, 'Could not create an invite link')
    }
  }
  const share = () => {
    Share.share({ message: link }).catch((err: unknown) =>
      alertError(err, 'Could not share the link'),
    )
  }
  const askRevoke = (invite: PendingInvite) =>
    confirmAction({
      title: 'Revoke this invite?',
      description: 'Its link stops working.',
      confirm: 'Revoke',
      failure: 'Could not revoke the invite',
      run: async () => {
        await revoke.mutateAsync(invite.id)
        if (created?.id === invite.id) setCreated(null)
      },
    })

  return (
    <View className="gap-4">
      <Text variant="muted">
        Anyone who opens an invite link can join as a contributor. Each link
        works once and expires after 7 days.
      </Text>
      {created ? (
        <View className="gap-3 rounded-2xl bg-muted p-4">
          <Text selectable className="text-sm">
            {link}
          </Text>
          <Button onPress={share}>
            <Text>Share link</Text>
          </Button>
          <Text variant="muted">
            Share it now. For safety it is not shown again.
          </Text>
        </View>
      ) : null}
      <Button
        variant="outline"
        disabled={create.isPending}
        onPress={() => void createLink()}
      >
        <Text>{create.isPending ? 'Creating…' : 'Create invite link'}</Text>
      </Button>
      {pending.isError ? (
        <Text className="text-sm text-destructive">
          Could not load the invites.
        </Text>
      ) : null}
      {(pending.data ?? []).map((invite) => (
        <View
          key={invite.id}
          className="flex-row items-center justify-between gap-3"
        >
          <Text variant="muted" className="flex-1">
            Unused link, expires {formatMomentDate(invite.expiresAt)}
          </Text>
          <Button
            variant="secondary"
            size="sm"
            onPress={() => askRevoke(invite)}
          >
            <Text>Revoke</Text>
          </Button>
        </View>
      ))}
    </View>
  )
}

import { inviteTokenFrom } from '@budget/ledger/households/invite.util'
import {
  useAcceptInvite,
  useInvitePreview,
} from '@budget/ledger/households/use-household-invites'
import { useState } from 'react'
import { ActivityIndicator } from 'react-native'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { errorMessage } from '@/lib/errors'
import { showToast } from '@/lib/toast-store'
import { FormError } from '@/shared/components/FormError'
import { SheetHeader, useCloseSheet } from '@/shared/components/Sheet'

// Invite links open the web app, so on the phone the link is pasted: it is
// previewed first, and joined only when the user says so.
export function JoinGroup() {
  const [text, setText] = useState('')
  const token = inviteTokenFrom(text)
  return (
    <>
      <SheetHeader
        title="Join a group"
        description="Paste the invite link someone sent you. Your personal entries stay separate and are not shared."
      />
      <Input
        aria-label="Invite link"
        value={text}
        onChangeText={setText}
        placeholder="Paste the link here"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {token ? <InvitePreview key={token} token={token} /> : null}
      {text.trim() && !token ? (
        <FormError message="That doesn't look like an invite link." />
      ) : null}
    </>
  )
}

function InvitePreview({ token }: { token: string }) {
  const preview = useInvitePreview(token)
  const accept = useAcceptInvite()
  const close = useCloseSheet()

  if (preview.isLoading) return <ActivityIndicator />
  if (!preview.data) {
    return (
      <FormError message="This invite can't be used. It may have expired, been revoked, or already been used. Ask for a new link." />
    )
  }

  const { householdName, invitedBy } = preview.data
  const join = async () => {
    try {
      await accept.mutateAsync(token)
      showToast(`Viewing ${householdName}`)
      close()
    } catch {
      // Shown below, from the mutation's own error.
    }
  }
  return (
    <>
      <Card flat className="gap-1 px-4 py-3.5">
        <Text className="font-bold text-[17px]">{householdName}</Text>
        <Text variant="caption">
          {invitedBy
            ? `${invitedBy} invited you to this group.`
            : 'You have been invited to this group.'}{' '}
          Everyone in it sees and adds to the same income and expenses.
        </Text>
      </Card>
      {accept.isError ? (
        <FormError
          message={errorMessage(accept.error, 'Could not join the group')}
        />
      ) : null}
      <Button disabled={accept.isPending} onPress={() => void join()}>
        <Text>{accept.isPending ? 'Joining…' : 'Join group'}</Text>
      </Button>
    </>
  )
}

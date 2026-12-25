import { inviteTokenFrom } from '@budget/ledger/households/invite.util'
import {
  useAcceptInvite,
  useInvitePreview,
} from '@budget/ledger/households/use-household-invites'
import { useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { errorMessage } from '@/lib/errors'
import { FormError } from '@/shared/components/FormError'

// Invite links open the web app, so on the phone the link is pasted: it is
// previewed first, and joined only when the user says so.
export function JoinGroup({ onJoined }: { onJoined: () => void }) {
  const [text, setText] = useState('')
  const token = inviteTokenFrom(text)
  return (
    <View className="gap-4">
      <Text variant="muted">
        Paste the invite link someone sent you. Your personal entries stay
        separate and are not shared.
      </Text>
      <Input
        aria-label="Invite link"
        value={text}
        onChangeText={setText}
        placeholder="Paste the link here"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {token ? (
        <InvitePreview key={token} token={token} onJoined={onJoined} />
      ) : null}
      {text.trim() && !token ? (
        <FormError message="That doesn't look like an invite link." />
      ) : null}
    </View>
  )
}

function InvitePreview({
  token,
  onJoined,
}: {
  token: string
  onJoined: () => void
}) {
  const preview = useInvitePreview(token)
  const accept = useAcceptInvite()

  if (preview.isLoading) return <ActivityIndicator />
  if (!preview.data) {
    return (
      <FormError message="This invite can't be used. It may have expired, been revoked, or already been used. Ask for a new link." />
    )
  }

  const { householdName, invitedBy } = preview.data
  return (
    <Card>
      <CardContent className="gap-4">
        <CardTitle>Join {householdName}?</CardTitle>
        <Text variant="muted">
          {invitedBy
            ? `${invitedBy} invited you to this group.`
            : 'You have been invited to this group.'}{' '}
          Everyone in it sees and adds to the same income and expenses.
        </Text>
        {accept.isError ? (
          <FormError
            message={errorMessage(accept.error, 'Could not join the group')}
          />
        ) : null}
        <Button
          disabled={accept.isPending}
          onPress={() => accept.mutate(token, { onSuccess: onJoined })}
        >
          <Text>{accept.isPending ? 'Joining…' : 'Join group'}</Text>
        </Button>
      </CardContent>
    </Card>
  )
}

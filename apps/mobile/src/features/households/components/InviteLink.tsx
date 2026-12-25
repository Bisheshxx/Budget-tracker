import {
  formatMomentDate,
  inviteUrl,
} from '@budget/ledger/households/invite.util'
import { useHouseholdInvites } from '@budget/ledger/households/use-household-invites'
import { useHouseholds } from '@budget/ledger/households/use-households'
import * as Clipboard from 'expo-clipboard'
import { useState } from 'react'
import type { CreatedInvite } from '@budget/domain/types/household-member.type'
import type { Household } from '@budget/domain/types/household.type'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { WEB_URL } from '@/composition'
import { showError } from '@/lib/notify-error'
import { showToast } from '@/lib/toast-store'
import { Icon } from '@/shared/components/Icon'
import { SheetHeader } from '@/shared/components/Sheet'

/** Invite people to the active group. */
export function InviteLink() {
  const { active } = useHouseholds()
  // Right after creating a group, for the moment before it becomes active.
  if (!active || active.isPersonal) return null
  return <GroupInvite key={active.id} household={active} />
}

// Only a link's hash is stored, so the link itself is shown once, right after
// it is made: that is why it isn't there until someone asks for one.
function GroupInvite({ household }: { household: Household }) {
  const { create } = useHouseholdInvites(household.id)
  const [created, setCreated] = useState<CreatedInvite | null>(null)
  const link = created ? inviteUrl(WEB_URL, created.token) : null

  const makeLink = async () => {
    try {
      setCreated(await create.mutateAsync())
    } catch (err) {
      showError(err, 'Could not make an invite link')
    }
  }
  const copy = async (text: string) => {
    try {
      await Clipboard.setStringAsync(text)
      showToast('Invite link copied')
    } catch (err) {
      showError(err, 'Could not copy the link')
    }
  }

  return (
    <>
      <SheetHeader
        title={`Invite to ${household.name}`}
        description="Whoever opens an invite link can join as a Contributor. Send it to someone you share costs with."
      />
      <Card flat className="flex-row items-center gap-3 px-4 py-3.5">
        <Icon name="link" tone="muted-foreground" strokeWidth={1.8} />
        <Text className="flex-1 font-bold text-[14px]" numberOfLines={1}>
          {link ?? 'Your link shows up here'}
        </Text>
      </Card>
      {created ? (
        <Text variant="caption" className="-mt-1.5">
          Expires on {formatMomentDate(created.expiresAt)}
        </Text>
      ) : null}
      {link ? (
        <Button onPress={() => void copy(link)}>
          <Icon name="copy" size={18} tone="ink-foreground" />
          <Text>Copy link</Text>
        </Button>
      ) : null}
      <Button
        variant={link ? 'outline' : 'default'}
        disabled={create.isPending}
        onPress={() => void makeLink()}
      >
        <Text>{link ? 'Make a new link' : 'Make a link'}</Text>
      </Button>
      <Text variant="caption" className="text-center">
        Each link works once, so make one for each person.
      </Text>
    </>
  )
}

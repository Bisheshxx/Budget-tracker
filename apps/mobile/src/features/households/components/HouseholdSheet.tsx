import { useState } from 'react'
import { CreateGroup } from '@/features/households/components/CreateGroup'
import { HouseholdList } from '@/features/households/components/HouseholdList'
import { InviteLink } from '@/features/households/components/InviteLink'
import { JoinGroup } from '@/features/households/components/JoinGroup'
import { Sheet } from '@/shared/components/Sheet'

export type HouseholdView = 'list' | 'create' | 'join' | 'invite'

const LABELS: Record<HouseholdView, string> = {
  list: 'Choose household',
  create: 'Create a group',
  join: 'Join a group',
  invite: 'Invite people',
}

// Everything about which Household is active, in one sheet: picking one,
// making or joining a group, and inviting people to the active one. Each view
// replaces the last, so creating a group goes straight on to inviting.
export function HouseholdSheet({
  open,
  onClose,
}: {
  /** The view to start on; null is closed. */
  open: HouseholdView | null
  onClose: () => void
}) {
  // Mounted only while open, so it starts on the asked-for view every time.
  return open ? <OpenHouseholdSheet start={open} onClose={onClose} /> : null
}

function OpenHouseholdSheet({
  start,
  onClose,
}: {
  start: HouseholdView
  onClose: () => void
}) {
  const [view, setView] = useState(start)
  return (
    <Sheet open label={LABELS[view]} onClose={onClose}>
      {view === 'list' ? (
        <HouseholdList
          onCreate={() => setView('create')}
          onJoin={() => setView('join')}
        />
      ) : null}
      {view === 'create' ? (
        <CreateGroup onCreated={() => setView('invite')} />
      ) : null}
      {view === 'join' ? <JoinGroup /> : null}
      {view === 'invite' ? <InviteLink /> : null}
    </Sheet>
  )
}

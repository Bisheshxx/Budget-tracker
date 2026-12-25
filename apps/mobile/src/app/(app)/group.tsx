import { useHouseholds } from '@budget/ledger/households/use-households'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { useServices } from '@budget/ledger/services-context'
import { router } from 'expo-router'
import type { ReactNode } from 'react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { GroupInvites } from '@/features/households/components/GroupInvites'
import { GroupMembers } from '@/features/households/components/GroupMembers'
import { GroupSettingsForm } from '@/features/households/components/GroupSettingsForm'
import { Screen } from '@/shared/components/Screen'

// The active group: its people, invite links, and (for its Admin) settings.
export default function GroupScreen() {
  const { households: householdService } = useServices()
  const { active } = useHouseholds()
  const { profile } = useProfile()

  if (!active || active.isPersonal || !profile) {
    return (
      <Screen title="Group" back>
        <Text variant="muted">
          You're in your personal ledger, which only you can see. Pick a group
          in Settings to manage it.
        </Text>
      </Screen>
    )
  }

  // Sections are keyed by Household, so switching never shows one group's
  // unsaved values or new invite link under another.
  return (
    <Screen title={active.name} back>
      <Section title="Members">
        <GroupMembers
          key={active.id}
          household={active}
          profileId={profile.id}
          onLeft={() => router.back()}
        />
      </Section>
      {householdService.canInvite(active) ? (
        <Section title="Invite people">
          <GroupInvites key={active.id} householdId={active.id} />
        </Section>
      ) : null}
      {active.role === 'admin' ? (
        <Section title="Group settings">
          <GroupSettingsForm key={active.id} household={active} />
        </Section>
      ) : null}
    </Screen>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardContent className="gap-4">
        <CardTitle>{title}</CardTitle>
        {children}
      </CardContent>
    </Card>
  )
}

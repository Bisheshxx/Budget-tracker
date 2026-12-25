import { useAuth } from '@budget/ledger/auth/auth-context'
import { useHouseholds } from '@budget/ledger/households/use-households'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { HouseholdSwitcher } from '@/features/households/components/HouseholdSwitcher'
import { AppearancePicker } from '@/features/profile/components/AppearancePicker'
import { GoalEmailSwitch } from '@/features/profile/components/GoalEmailSwitch'
import { LinkRow } from '@/shared/components/LinkRow'
import { Screen } from '@/shared/components/Screen'

export default function SettingsScreen() {
  const { session, signOut } = useAuth()
  const { active } = useHouseholds()
  return (
    <Screen title="Settings">
      <Card className="gap-0 overflow-hidden py-2">
        <LinkRow href="/profile" label="Your profile" />
        <LinkRow href="/categories" label="Categories" />
        <LinkRow href="/recurring" label="Recurring transactions" />
      </Card>
      <Card className="gap-3 overflow-hidden pb-2">
        <CardContent className="gap-3">
          <CardTitle>Groups</CardTitle>
          <Text variant="muted">
            A group is a shared ledger. Your personal entries stay separate.
          </Text>
          <HouseholdSwitcher />
        </CardContent>
        {active && !active.isPersonal ? (
          <LinkRow href="/group" label={`Manage ${active.name}`} />
        ) : null}
        <LinkRow href="/new-group" label="New group" />
        <LinkRow href="/join" label="Join with an invite link" />
      </Card>
      <Card>
        <CardContent className="gap-5">
          <AppearancePicker />
          <GoalEmailSwitch />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="gap-4">
          <Text variant="muted">Signed in as {session?.user.email}</Text>
          <Button variant="outline" onPress={() => void signOut()}>
            <Text>Sign out</Text>
          </Button>
        </CardContent>
      </Card>
    </Screen>
  )
}

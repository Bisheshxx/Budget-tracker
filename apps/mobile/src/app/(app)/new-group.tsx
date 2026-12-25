import { router } from 'expo-router'
import { Text } from '@/components/ui/text'
import { CreateGroupForm } from '@/features/households/components/CreateGroupForm'
import { Screen } from '@/shared/components/Screen'

export default function NewGroupScreen() {
  return (
    <Screen title="New group" back>
      <Text variant="muted">
        A group is a shared ledger: everyone in it sees and adds to the same
        income and expenses. Your personal entries stay separate.
      </Text>
      <CreateGroupForm onCreated={() => router.replace('/group')} />
    </Screen>
  )
}

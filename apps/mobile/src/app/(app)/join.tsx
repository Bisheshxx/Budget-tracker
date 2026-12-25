import { router } from 'expo-router'
import { JoinGroup } from '@/features/households/components/JoinGroup'
import { Screen } from '@/shared/components/Screen'

export default function JoinScreen() {
  return (
    <Screen title="Join a group" back>
      <JoinGroup onJoined={() => router.replace('/group')} />
    </Screen>
  )
}

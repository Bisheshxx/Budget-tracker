import { useAuth } from '@budget/ledger/auth/auth-context'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

// Shown to a signed-in user who hasn't finished Onboarding (name, currency,
// Period start day), which only the web app offers so far.
export function FinishOnboarding() {
  const { signOut } = useAuth()
  return (
    <SafeAreaView className="flex-1 justify-center gap-6 bg-background p-6">
      <View className="gap-2">
        <Text variant="h3">Finish setting up on the web</Text>
        <Text variant="muted">
          Sign in to the web app to choose your name, currency and when your
          month starts. Then come back here.
        </Text>
      </View>
      <Button variant="outline" onPress={() => void signOut()}>
        <Text>Sign out</Text>
      </Button>
    </SafeAreaView>
  )
}

import { useProfile } from '@budget/ledger/profile/use-profile'
import { Link } from 'expo-router'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

// Home. The Activity list and Period summary replace this placeholder next
// (see .scratch/mobile/PROGRESS.md, step 5).
export default function HomeScreen() {
  const { profile } = useProfile()
  return (
    <SafeAreaView className="flex-1 bg-background p-6">
      <View className="flex-row items-center justify-between">
        <Text variant="h3">Hi, {profile?.displayName}</Text>
        <Link href="/settings" asChild>
          <Button variant="ghost" size="sm">
            <Text>Settings</Text>
          </Button>
        </Link>
      </View>
    </SafeAreaView>
  )
}

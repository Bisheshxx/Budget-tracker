import { useAuth } from '@budget/ledger/auth/auth-context'
import { router } from 'expo-router'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'

export default function SettingsScreen() {
  const { session, signOut } = useAuth()
  return (
    <SafeAreaView className="flex-1 gap-6 bg-background p-6">
      <View className="flex-row items-center justify-between">
        <Text variant="h3">Settings</Text>
        <Button variant="ghost" size="sm" onPress={() => router.back()}>
          <Text>Done</Text>
        </Button>
      </View>
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent className="gap-4">
          <Text variant="muted">Signed in as {session?.user.email}</Text>
          <Button variant="outline" onPress={() => void signOut()}>
            <Text>Sign out</Text>
          </Button>
        </CardContent>
      </Card>
    </SafeAreaView>
  )
}

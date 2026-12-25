import { useProfile } from '@budget/ledger/profile/use-profile'
import { Link } from 'expo-router'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { HouseholdSwitcher } from '@/features/households/components/HouseholdSwitcher'
import { ActivityList } from '@/features/transactions/components/ActivityList'
import { PeriodSummaryCard } from '@/features/transactions/components/PeriodSummaryCard'

// Home: the active Household's Period at a glance, then its Activity.
export default function HomeScreen() {
  const { profile } = useProfile()
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'bottom']}>
      <ActivityList
        header={
          <>
            <View className="flex-row items-center justify-between">
              <Text variant="h3">Hi, {profile?.displayName}</Text>
              <Link href="/settings" asChild>
                <Button variant="ghost" size="sm">
                  <Text>Settings</Text>
                </Button>
              </Link>
            </View>
            <HouseholdSwitcher />
            <PeriodSummaryCard />
          </>
        }
      />
      <View className="absolute bottom-8 left-0 right-0 items-center">
        <Link href="/add" asChild>
          <Button size="lg" className="rounded-full px-8 shadow-md">
            <Text>Add entry</Text>
          </Button>
        </Link>
      </View>
    </SafeAreaView>
  )
}

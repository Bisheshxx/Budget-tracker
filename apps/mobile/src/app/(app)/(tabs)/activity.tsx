import { router } from 'expo-router'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { HouseholdSwitcher } from '@/features/households/components/HouseholdSwitcher'
import { ActivityList } from '@/features/transactions/components/ActivityList'
import { AddButton } from '@/shared/components/AddButton'
import { ScreenHeader } from '@/shared/components/ScreenHeader'

export default function ActivityScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="gap-3 px-5 pt-3">
        <ScreenHeader
          title="Activity"
          action={
            <AddButton label="Add entry" onPress={() => router.push('/add')} />
          }
        />
        <HouseholdSwitcher />
      </View>
      <ActivityList />
    </SafeAreaView>
  )
}

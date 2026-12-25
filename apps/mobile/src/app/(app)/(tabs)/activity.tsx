import { useState } from 'react'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Button } from '@/components/ui/button'
import { HouseholdPill } from '@/features/households/components/HouseholdPill'
import { ActivityList } from '@/features/transactions/components/ActivityList'
import { EntrySheet } from '@/shared/components/EntrySheet'
import { Icon } from '@/shared/components/Icon'
import { ScreenHeader } from '@/shared/components/ScreenHeader'

export default function ActivityScreen() {
  const [adding, setAdding] = useState(false)
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ActivityList
        header={
          <ScreenHeader title="Activity">
            <View className="shrink flex-row gap-2">
              <HouseholdPill dot={false} />
              <Button
                variant="roundInk"
                aria-label="Add transaction"
                onPress={() => setAdding(true)}
              >
                <Icon name="plus" tone="ink-foreground" />
              </Button>
            </View>
          </ScreenHeader>
        }
      />
      <EntrySheet
        type={adding ? 'expense' : null}
        onClose={() => setAdding(false)}
      />
    </SafeAreaView>
  )
}

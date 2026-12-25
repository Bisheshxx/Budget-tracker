import { useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { HouseholdPill } from '@/features/households/components/HouseholdPill'
import { ActivityList } from '@/features/transactions/components/ActivityList'
import { useCategoryFilter } from '@/features/transactions/hooks/use-category-filter'
import { EntrySheet } from '@/shared/components/EntrySheet'
import { Fab } from '@/shared/components/Fab'
import { ScreenHeader } from '@/shared/components/ScreenHeader'

export default function ActivityScreen() {
  const [adding, setAdding] = useState(false)
  const { filter, clear } = useCategoryFilter()
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ActivityList
        // Opening another category starts the list and its filters over.
        key={JSON.stringify(filter)}
        category={filter}
        onClearCategory={clear}
        header={
          <ScreenHeader title="Activity">
            <HouseholdPill />
          </ScreenHeader>
        }
      />
      <Fab label="Add transaction" onPress={() => setAdding(true)} />
      <EntrySheet
        type={adding ? 'expense' : null}
        onClose={() => setAdding(false)}
      />
    </SafeAreaView>
  )
}

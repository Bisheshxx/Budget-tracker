import { useProfile } from '@budget/ledger/profile/use-profile'
import { usePeriodSummary } from '@budget/ledger/transactions/use-transactions'
import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import type { TransactionType } from '@budget/domain/types/transaction.type'
import { Text } from '@/components/ui/text'
import { HomeGoalCard } from '@/features/goals/components/HomeGoalCard'
import { HouseholdPill } from '@/features/households/components/HouseholdPill'
import { PeriodHero } from '@/features/transactions/components/PeriodHero'
import { RecentEntries } from '@/features/transactions/components/RecentEntries'
import { TopSpending } from '@/features/transactions/components/TopSpending'
import { useOpenCategory } from '@/features/transactions/hooks/use-category-filter'
import { ActionCard } from '@/shared/components/ActionCard'
import { EntrySheet } from '@/shared/components/EntrySheet'
import { LoadError } from '@/shared/components/ErrorState'
import { Fab } from '@/shared/components/Fab'
import { Screen } from '@/shared/components/Screen'

// Home: the active Household's Period at a glance, shortcuts, and the latest
// entries.
export default function HomeScreen() {
  const { profile } = useProfile()
  const { summary, isError } = usePeriodSummary()
  const openCategory = useOpenCategory()
  const [adding, setAdding] = useState<TransactionType | null>(null)
  return (
    <Screen
      fab={<Fab label="Add transaction" onPress={() => setAdding('expense')} />}
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="shrink gap-0.5">
          <Text variant="muted">Welcome back,</Text>
          <Text variant="h1" numberOfLines={1}>
            {profile?.displayName}
          </Text>
        </View>
        <HouseholdPill />
      </View>
      {isError && !summary ? (
        <LoadError />
      ) : (
        <>
          <PeriodHero />
          <View className="flex-row gap-2.5">
            <ActionCard
              icon="income"
              label="Income"
              onPress={() => setAdding('income')}
            />
            <ActionCard
              icon="repeat"
              label="Recurring"
              onPress={() => router.push('/recurring')}
            />
            <ActionCard
              icon="target"
              label="Goals"
              onPress={() => router.navigate('/goals')}
            />
          </View>
          <TopSpending
            onViewAll={() => router.navigate('/reports')}
            onOpen={openCategory}
          />
          <HomeGoalCard onPress={() => router.navigate('/goals')} />
          <RecentEntries onSeeAll={() => router.navigate('/activity')} />
        </>
      )}
      <EntrySheet type={adding} onClose={() => setAdding(null)} />
    </Screen>
  )
}

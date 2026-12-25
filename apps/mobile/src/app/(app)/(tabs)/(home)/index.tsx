import { useProfile } from '@budget/ledger/profile/use-profile'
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
import { ActionCard } from '@/shared/components/ActionCard'
import { EntrySheet } from '@/shared/components/EntrySheet'
import { Screen } from '@/shared/components/Screen'

// Home: the active Household's Period at a glance, shortcuts, and the latest
// entries.
export default function HomeScreen() {
  const { profile } = useProfile()
  const [adding, setAdding] = useState<TransactionType | null>(null)
  return (
    <Screen>
      <View className="flex-row items-start justify-between gap-3">
        <View className="shrink gap-0.5">
          <Text variant="muted">Welcome back,</Text>
          <Text variant="h1" numberOfLines={1}>
            {profile?.displayName}
          </Text>
        </View>
        <HouseholdPill />
      </View>
      <PeriodHero />
      <View className="flex-row gap-2.5">
        <ActionCard
          filled
          icon="plus"
          label="Add"
          onPress={() => setAdding('expense')}
        />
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
      <TopSpending onViewAll={() => router.navigate('/reports')} />
      <HomeGoalCard onPress={() => router.navigate('/goals')} />
      <RecentEntries onSeeAll={() => router.navigate('/activity')} />
      <EntrySheet type={adding} onClose={() => setAdding(null)} />
    </Screen>
  )
}

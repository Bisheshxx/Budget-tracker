import { useProfile } from '@budget/ledger/profile/use-profile'
import { ArrowDownLeft, ArrowUpRight, Repeat, Tags } from 'lucide-react-native'
import { View } from 'react-native'
import { HouseholdSwitcher } from '@/features/households/components/HouseholdSwitcher'
import { RecentlyPosted } from '@/features/recurring/components/RecentlyPosted'
import { PeriodSummaryCard } from '@/features/transactions/components/PeriodSummaryCard'
import { RecentEntries } from '@/features/transactions/components/RecentEntries'
import { TopSpendingCard } from '@/features/transactions/components/TopSpendingCard'
import { QuickAction } from '@/shared/components/QuickAction'
import { Screen } from '@/shared/components/Screen'

// Home: the active Household's Period at a glance, shortcuts, and the latest
// entries.
export default function HomeScreen() {
  const { profile } = useProfile()
  return (
    <Screen title={`Hi, ${profile?.displayName ?? 'there'}`}>
      <HouseholdSwitcher />
      <PeriodSummaryCard />
      <View className="flex-row justify-between py-1">
        <QuickAction href="/add" label="Spent" icon={ArrowUpRight} />
        <QuickAction
          href="/add?type=income"
          label="Income"
          icon={ArrowDownLeft}
        />
        <QuickAction href="/recurring" label="Recurring" icon={Repeat} />
        <QuickAction href="/categories" label="Categories" icon={Tags} />
      </View>
      <TopSpendingCard />
      <RecentlyPosted />
      <RecentEntries />
    </Screen>
  )
}

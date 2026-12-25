import { resolvePeriod } from '@budget/domain/lib/period'
import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { useHasTrend } from '@budget/ledger/reports/use-has-trend'
import { useReports } from '@budget/ledger/reports/use-reports'
import { View } from 'react-native'
import type { PeriodRange } from '@budget/domain/lib/period'
import { LoadError } from '@/shared/components/ErrorState'
import { SkeletonRows } from '@/shared/components/Skeleton'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { topSpending } from '@/features/transactions/utils/activity.util'
import { CategoryAvatar } from '@/shared/components/CategoryIcon'
import { ListRow } from '@/shared/components/ListRow'
import { Money } from '@/shared/components/Money'
import { SectionTitle } from '@/shared/components/SectionTitle'
import { CHANGE_CLASS, spendingChange } from '@/shared/utils/change.util'
import { useLedgerSettings } from '@/shared/hooks/use-ledger-settings'

/** Where most of this Period's spending went, against last Period. */
export function TopSpending({
  onViewAll,
  onOpen,
}: {
  onViewAll: () => void
  onOpen: (categoryId: string | null, days: PeriodRange) => void
}) {
  const { today, periodStartDay } = useLedgerSettings()
  const { report, isError } = useReports('period')
  const hasTrend = useHasTrend('period')
  const top = topSpending(report, 3)

  return (
    <View className="gap-3">
      <SectionTitle
        title="Your spending"
        action="View all"
        onAction={onViewAll}
      />
      {top.map((spend) => (
        <SpendingCard
          key={spend.categoryId ?? 'uncategorized'}
          spend={spend}
          hasTrend={hasTrend}
          onPress={() =>
            onOpen(spend.categoryId, resolvePeriod(today, periodStartDay))
          }
        />
      ))}
      {top.length === 0 ? (
        <NoSpending loading={!report && !isError} isError={!report} />
      ) : null}
    </View>
  )
}

function SpendingCard({
  spend,
  hasTrend,
  onPress,
}: {
  spend: ReturnType<typeof topSpending>[number]
  hasTrend: boolean
  onPress: () => void
}) {
  const { currency } = useLedgerSettings()
  const { categoryFor } = useCategoryLookup()
  const category = categoryFor(spend.categoryId)
  const change = spendingChange(spend.delta)
  return (
    <Card className="px-4">
      <ListRow
        leading={<CategoryAvatar category={category} />}
        title={category?.name ?? 'Uncategorized'}
        subtitle={
          hasTrend ? (
            <>
              <Text
                className={`font-bold text-[13px] ${CHANGE_CLASS[change.tone]}`}
              >
                {change.text}
              </Text>
              {change.compared ? ' vs last Period' : ' this Period'}
            </>
          ) : (
            'This Period'
          )
        }
        trailing={<Money cents={spend.amountCents} currency={currency} />}
        onPress={onPress}
      />
    </Card>
  )
}

function NoSpending({
  loading,
  isError,
}: {
  loading: boolean
  isError: boolean
}) {
  if (loading) return <SkeletonRows />
  if (isError) return <LoadError />
  return (
    <Card className="p-[18px]">
      <Text variant="muted">No spending yet this Period.</Text>
    </Card>
  )
}

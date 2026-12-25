import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { useReports } from '@budget/ledger/reports/use-reports'
import { View } from 'react-native'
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
export function TopSpending({ onViewAll }: { onViewAll: () => void }) {
  const { currency } = useLedgerSettings()
  const { report, isError } = useReports('period')
  const { categoryFor } = useCategoryLookup()
  const top = topSpending(report, 3)

  return (
    <View className="gap-3">
      <SectionTitle
        title="Your spending"
        action="View all"
        onAction={onViewAll}
      />
      {top.length === 0 && (report || isError) ? (
        <Card className="p-[18px]">
          <Text variant="muted">
            {isError
              ? "Couldn't load your spending. Pull to try again."
              : 'No spending yet this Period.'}
          </Text>
        </Card>
      ) : null}
      {top.map((spend) => {
        const category = categoryFor(spend.categoryId)
        const change = spendingChange(spend.delta)
        return (
          <Card key={spend.categoryId ?? 'uncategorized'} className="px-4">
            <ListRow
              leading={<CategoryAvatar category={category} />}
              title={category?.name ?? 'Uncategorized'}
              subtitle={
                <>
                  <Text
                    className={`font-bold text-[13px] ${CHANGE_CLASS[change.tone]}`}
                  >
                    {change.text}
                  </Text>
                  {change.compared ? ' vs last Period' : ' this Period'}
                </>
              }
              trailing={<Money cents={spend.amountCents} currency={currency} />}
            />
          </Card>
        )
      })}
    </View>
  )
}

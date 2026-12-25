import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { usePeriodSummary } from '@budget/ledger/transactions/use-transactions'
import { useLedger } from '@budget/ledger/use-ledger'
import { useColorScheme } from 'nativewind'
import { View } from 'react-native'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { topSpending } from '@/features/transactions/utils/activity.util'
import { categoryColor } from '@/lib/theme'
import { Money } from '@/shared/components/Money'
import { ProgressBar } from '@/shared/components/ProgressBar'

/** Where most of this Period's spending went; absent until there is any. */
export function TopSpendingCard() {
  const { ledger } = useLedger()
  const { summary } = usePeriodSummary()
  const { categoryFor } = useCategoryLookup()
  const { colorScheme } = useColorScheme()
  const top = topSpending(summary, 3)
  if (top.length === 0) return null

  return (
    <Card>
      <CardContent className="gap-4">
        <CardTitle>Your spending</CardTitle>
        {top.map((spend) => {
          const category = categoryFor(spend.categoryId)
          return (
            <View key={spend.categoryId ?? 'uncategorized'} className="gap-2">
              <View className="flex-row justify-between gap-3">
                <Text className="flex-1" numberOfLines={1}>
                  {category?.name ?? 'Uncategorized'}
                </Text>
                <Money
                  cents={spend.amountCents}
                  currency={ledger?.currency ?? 'USD'}
                />
              </View>
              <ProgressBar
                value={spend.share}
                color={categoryColor(category?.colorHex, colorScheme)}
              />
            </View>
          )
        })}
      </CardContent>
    </Card>
  )
}

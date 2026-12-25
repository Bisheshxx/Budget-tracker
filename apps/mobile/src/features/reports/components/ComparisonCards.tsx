import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { View } from 'react-native'
import type {
  CategoryDelta,
  Delta,
  PeriodComparison,
} from '@budget/domain/types/report.type'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { DeltaText } from '@/features/reports/components/DeltaText'
import { cn } from '@/lib/utils'
import { CategoryDot } from '@/shared/components/CategoryDot'
import { Money } from '@/shared/components/Money'

/** Spent, income and what remains, each against the previous window. */
export function ComparisonCards({
  comparison,
  currency,
}: {
  comparison: PeriodComparison
  currency: string
}) {
  return (
    <>
      <Total
        label="Spent"
        delta={comparison.expenses}
        currency={currency}
        direction="spend"
        large
      />
      <View className="flex-row gap-4">
        <Total
          label="Income"
          delta={comparison.income}
          currency={currency}
          direction="earn"
        />
        <Total
          label="Remaining"
          delta={comparison.net}
          currency={currency}
          direction="earn"
        />
      </View>
    </>
  )
}

function Total({
  label,
  delta,
  currency,
  direction,
  large = false,
}: {
  label: string
  delta: Delta
  currency: string
  direction: 'spend' | 'earn'
  large?: boolean
}) {
  return (
    <Card className={large ? undefined : 'flex-1'}>
      <CardContent className="gap-1">
        <Text variant="muted">{label}</Text>
        <Money
          cents={delta.currentCents}
          currency={currency}
          className={cn('text-lg font-semibold', large && 'text-4xl')}
        />
        <DeltaText delta={delta} currency={currency} direction={direction} />
      </CardContent>
    </Card>
  )
}

/** Which categories drove the change. */
export function CategoryChanges({
  deltas,
  currency,
}: {
  deltas: CategoryDelta[]
  currency: string
}) {
  const { categoryFor } = useCategoryLookup()
  if (deltas.length === 0) return null
  return (
    <Card>
      <CardContent className="gap-4">
        <CardTitle>Compared with before</CardTitle>
        {deltas.map((delta) => {
          const category = categoryFor(delta.categoryId)
          return (
            <View
              key={delta.categoryId ?? 'uncategorized'}
              className="flex-row items-center gap-3"
            >
              <CategoryDot colorHex={category?.colorHex} />
              <Text className="flex-1" numberOfLines={1}>
                {category?.name ?? 'Uncategorized'}
              </Text>
              <DeltaText delta={delta} currency={currency} direction="spend" />
            </View>
          )
        })}
      </CardContent>
    </Card>
  )
}

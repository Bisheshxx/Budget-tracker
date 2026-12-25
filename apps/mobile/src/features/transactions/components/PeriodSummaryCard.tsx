import { useLedger } from '@budget/ledger/use-ledger'
import { usePeriodSummary } from '@budget/ledger/transactions/use-transactions'
import { View } from 'react-native'
import { Card, CardContent } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { periodTotals } from '@/features/transactions/utils/activity.util'
import { cn } from '@/lib/utils'
import { Money } from '@/shared/components/Money'

// This Period's income, spending and what's left, for the active Household.
export function PeriodSummaryCard() {
  const { ledger } = useLedger()
  const { summary, daysIntoPeriod, loading, isError } = usePeriodSummary()
  const currency = ledger?.currency ?? 'USD'
  const totals = periodTotals(summary)

  return (
    <Card>
      <CardContent className="gap-3">
        <View className="flex-row items-baseline justify-between">
          <Text variant="muted">Left this Period</Text>
          <Text variant="muted">Day {daysIntoPeriod}</Text>
        </View>
        {isError ? (
          <Text className="text-sm text-destructive">
            Couldn't load this period's totals.
          </Text>
        ) : (
          <>
            <Money
              cents={totals.netCents}
              currency={currency}
              className={cn('text-4xl font-semibold', loading && 'opacity-40')}
            />
            <View className="flex-row gap-6">
              <Total
                label="Income"
                tone="income"
                currency={currency}
                cents={totals.incomeCents}
              />
              <Total
                label="Spent"
                tone="expense"
                currency={currency}
                cents={totals.expensesCents}
              />
            </View>
          </>
        )}
      </CardContent>
    </Card>
  )
}

function Total({
  label,
  cents,
  currency,
  tone,
}: {
  label: string
  cents: number
  currency: string
  tone: 'income' | 'expense'
}) {
  return (
    <View className="gap-0.5">
      <Text variant="muted">{label}</Text>
      <Money cents={cents} currency={currency} tone={tone} />
    </View>
  )
}

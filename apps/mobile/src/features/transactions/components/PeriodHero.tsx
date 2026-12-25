import { resolvePeriod } from '@budget/domain/lib/period'
import { usePeriodSummary } from '@budget/ledger/transactions/use-transactions'
import { View } from 'react-native'
import { Text } from '@/components/ui/text'
import { HeroBones, Skeleton } from '@/shared/components/Skeleton'
import { Money } from '@/shared/components/Money'
import { shortPeriod } from '@/shared/utils/date-text.util'
import { money } from '@/shared/utils/money-text.util'
import { daysLeftLabel } from '@/shared/utils/period-label.util'
import { useLedgerSettings } from '@/shared/hooks/use-ledger-settings'

// What's left of this Period in the active Household, and what came in and
// went out.
export function PeriodHero() {
  const { currency, today, periodStartDay: startDay } = useLedgerSettings()
  const { summary: totals } = usePeriodSummary()
  const period = shortPeriod(resolvePeriod(today, startDay))

  if (!totals) {
    return (
      <Skeleton>
        <HeroBones />
      </Skeleton>
    )
  }
  return (
    <View className="items-center gap-1.5">
      <Text variant="muted">Left this Period</Text>
      <Money
        cents={totals.netCents}
        currency={currency}
        fit
        className="text-[50px] leading-[55px] tracking-[-1.8px]"
      />
      <Text variant="caption">
        {period} · {daysLeftLabel(today, startDay)}
      </Text>
      <View className="mt-2.5 flex-row gap-2">
        <Text className="overflow-hidden rounded-full bg-income-bg px-3 py-1.5 font-bold text-[13px] text-income">
          In {money(totals.incomeCents, currency)}
        </Text>
        <Text className="overflow-hidden rounded-full bg-expense-bg px-3 py-1.5 font-bold text-[13px] text-expense">
          Out {money(totals.expensesCents, currency)}
        </Text>
      </View>
    </View>
  )
}

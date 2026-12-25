import { previousRange } from '@budget/domain/lib/period'
import { useDailySpending } from '@budget/ledger/reports/use-daily-spending'
import { View } from 'react-native'
import type { PeriodRange } from '@budget/domain/lib/period'
import type { WeekSlice } from '@budget/domain/types/report.type'
import type { ChartBar } from '@/features/reports/utils/report-screen.util'
import { Text } from '@/components/ui/text'
import { dayBars, weekBars } from '@/features/reports/utils/report-screen.util'
import { cn } from '@/lib/utils'
import { FormError } from '@/shared/components/FormError'
import { money } from '@/shared/utils/money-text.util'

/** Income and spending side by side for each week of the window. */
export function CashflowChart({
  weeks,
  currency,
}: {
  weeks: WeekSlice[]
  currency: string
}) {
  return (
    <Bars
      bars={weekBars(weeks)}
      currency={currency}
      spentLabel="Spent"
      other={{ label: 'Income', className: 'bg-chart-2' }}
    />
  )
}

/** Each day of the week, in front of the same day last week. */
export function DailyChart({
  week,
  currency,
}: {
  week: PeriodRange
  currency: string
}) {
  const current = useDailySpending(week)
  const previous = useDailySpending(previousRange(week))
  return (
    <>
      <Bars
        overlap
        bars={dayBars(week, current.days, previous.days)}
        currency={currency}
        spentLabel="This week"
        other={{ label: 'Last week', className: 'bg-track' }}
      />
      {current.isError || previous.isError ? (
        <FormError message="Couldn't load every day. Pull to try again." />
      ) : null}
    </>
  )
}

function Bars({
  bars,
  currency,
  spentLabel,
  other,
  overlap = false,
}: {
  bars: ChartBar[]
  currency: string
  spentLabel: string
  other: { label: string; className: string }
  /** Draw the two on top of each other rather than side by side. */
  overlap?: boolean
}) {
  return (
    <View className="gap-3">
      <View className="flex-row gap-4">
        <Legend label={spentLabel} className="bg-chart-1" />
        <Legend {...other} />
      </View>
      <View className="h-[160px] flex-row items-end gap-2 border-b border-border">
        {bars.map((bar) => (
          <View
            key={bar.key}
            className="h-full flex-1 flex-row items-end justify-center gap-1"
            accessible
            aria-label={`${bar.label}: ${spentLabel} ${money(bar.spentCents, currency)}, ${other.label} ${money(bar.otherCents, currency)}`}
          >
            <View
              className={cn(
                overlap
                  ? 'absolute bottom-0 w-7 rounded-b rounded-t-[10px]'
                  : 'w-3 rounded-b-[2px] rounded-t-[6px]',
                other.className,
              )}
              style={{ height: bar.otherHeight }}
            />
            <View
              className={cn(
                'bg-chart-1',
                overlap
                  ? 'w-7 rounded-b rounded-t-[10px]'
                  : 'w-3 rounded-b-[2px] rounded-t-[6px]',
              )}
              style={{ height: bar.spentHeight }}
            />
          </View>
        ))}
      </View>
      <View className="flex-row gap-2" aria-hidden>
        {bars.map((bar) => (
          <Text
            key={bar.key}
            className="flex-1 text-center font-bold text-[12px] text-muted-foreground"
            numberOfLines={1}
          >
            {bar.label}
          </Text>
        ))}
      </View>
    </View>
  )
}

function Legend({ label, className }: { label: string; className: string }) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View className={cn('h-2 w-2 rounded-full', className)} />
      <Text className="font-bold text-[12px] text-muted-foreground">
        {label}
      </Text>
    </View>
  )
}

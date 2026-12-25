import { previousRange } from '@budget/domain/lib/period'
import { useDailySpending } from '@budget/ledger/reports/use-daily-spending'
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import type { PeriodRange } from '@budget/domain/lib/period'
import type { WeekSlice } from '@budget/domain/types/report.type'
import type { ChartBar } from '@/features/reports/utils/report-screen.util'
import { Text } from '@/components/ui/text'
import { dayBars, weekBars } from '@/features/reports/utils/report-screen.util'
import { cn } from '@/lib/utils'
import { Bone, Skeleton } from '@/shared/components/Skeleton'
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
  if (current.isError || previous.isError) {
    return (
      <Text variant="muted" className="py-12 text-center">
        This chart isn't available right now.
      </Text>
    )
  }
  if (!current.days || !previous.days) {
    return (
      <Skeleton>
        <Bone className="h-[62px] rounded-2xl" />
        <Bone className="h-[188px] rounded-2xl" />
      </Skeleton>
    )
  }
  return (
    <Bars
      overlap
      bars={dayBars(week, current.days, previous.days)}
      currency={currency}
      spentLabel="This week"
      other={{ label: 'Last week', className: 'bg-chart-2' }}
    />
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
  const [openKey, setOpenKey] = useState<string | null>(null)
  // A bar from another window is simply not found, so nothing is open.
  const open = bars.find((bar) => bar.key === openKey)
  const shape = overlap
    ? 'w-7 rounded-b rounded-t-[10px]'
    : 'w-3 rounded-b-[2px] rounded-t-[6px]'

  return (
    <View className="gap-3">
      <BarAmounts
        bar={open}
        currency={currency}
        spentLabel={spentLabel}
        other={other}
      />
      <View className="flex-row gap-1">
        {bars.map((bar) => (
          <Pressable
            key={bar.key}
            role="button"
            aria-label={`${bar.label}: ${spentLabel} ${money(bar.spentCents, currency)}, ${other.label} ${money(bar.otherCents, currency)}`}
            aria-expanded={bar === open}
            className={cn('flex-1', open && bar !== open && 'opacity-40')}
            onPress={() => setOpenKey(bar === open ? null : bar.key)}
          >
            <View className="h-[160px] flex-row items-end justify-center gap-1 border-b border-border">
              <View
                className={cn(
                  shape,
                  other.className,
                  overlap && 'absolute bottom-0',
                )}
                style={{ height: bar.otherHeight }}
              />
              <View
                className={cn(shape, 'bg-chart-1')}
                style={{ height: bar.spentHeight }}
              />
            </View>
            <Text
              className={cn(
                'pt-3 text-center font-bold text-[12px] text-muted-foreground',
                bar === open && 'text-foreground',
              )}
              numberOfLines={1}
            >
              {bar.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

/** The legend, which gives the open bar's days and amounts. */
function BarAmounts({
  bar,
  currency,
  spentLabel,
  other,
}: {
  bar: ChartBar | undefined
  currency: string
  spentLabel: string
  other: { label: string; className: string }
}) {
  return (
    <View
      className="gap-1.5 rounded-2xl bg-muted px-3.5 py-2.5"
      aria-live="polite"
    >
      <Text variant="caption">
        {bar ? `${bar.label} · ${bar.days}` : 'Tap a bar to see its amounts'}
      </Text>
      <View className="flex-row gap-3">
        <Legend
          label={spentLabel}
          className="bg-chart-1"
          amount={bar && money(bar.spentCents, currency)}
        />
        <Legend {...other} amount={bar && money(bar.otherCents, currency)} />
      </View>
    </View>
  )
}

function Legend({
  label,
  className,
  amount,
}: {
  label: string
  className: string
  amount: string | undefined
}) {
  return (
    <View className="flex-1 gap-0.5">
      <View className="flex-row items-center gap-1.5">
        <View className={cn('h-2 w-2 rounded-full', className)} />
        <Text className="font-bold text-[12px] text-muted-foreground">
          {label}
        </Text>
      </View>
      {/* Kept while no bar is open, so the chart below never moves. */}
      <Text className="font-bold text-[14px] tabular-nums" numberOfLines={1}>
        {amount ?? '–'}
      </Text>
    </View>
  )
}

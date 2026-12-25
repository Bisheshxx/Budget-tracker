import { useState } from 'react'
import { Pressable, View } from 'react-native'
import type { PeriodRange } from '@budget/domain/lib/period'
import type { WeekSlice } from '@budget/domain/types/report.type'
import type { ReportSlice } from '@/features/reports/hooks/use-report-slices'
import type { IconName } from '@/shared/constants/icon-paths.constant'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import {
  CashflowChart,
  DailyChart,
} from '@/features/reports/components/BarChart'
import { CategoryDonut } from '@/features/reports/components/CategoryDonut'
import { useShadows } from '@/lib/use-shadows'
import { cn } from '@/lib/utils'
import { Icon } from '@/shared/components/Icon'

type Chart = 'bars' | 'donut'

const CHARTS: { value: Chart; label: string; icon: IconName }[] = [
  { value: 'bars', label: 'Bar chart', icon: 'chart' },
  { value: 'donut', label: 'Donut chart', icon: 'donut' },
]

/** The window as bars over time, or as a donut of its categories. */
export function ChartCard({
  weeks,
  week,
  slices,
  spentCents,
  currency,
}: {
  weeks: WeekSlice[]
  /** The days of the Week view, which charts days; null for the others. */
  week: PeriodRange | null
  slices: ReportSlice[]
  spentCents: number
  currency: string
}) {
  const [chart, setChart] = useState<Chart>('bars')
  const barsTitle = week ? 'Daily spending' : 'Cashflow'

  return (
    <Card className="gap-4 p-[18px]">
      <View className="flex-row items-center justify-between gap-3">
        <Text role="heading" className="font-extrabold text-[17px]">
          {chart === 'bars' ? barsTitle : 'By category'}
        </Text>
        <ChartToggle value={chart} onChange={setChart} />
      </View>
      {chart === 'donut' ? (
        <CategoryDonut
          slices={slices}
          spentCents={spentCents}
          currency={currency}
        />
      ) : week ? (
        <DailyChart week={week} currency={currency} />
      ) : (
        <CashflowChart weeks={weeks} currency={currency} />
      )}
    </Card>
  )
}

function ChartToggle({
  value,
  onChange,
}: {
  value: Chart
  onChange: (chart: Chart) => void
}) {
  const shadows = useShadows()
  return (
    <View
      className="flex-row gap-1 rounded-xl bg-segment p-[3px]"
      role="radiogroup"
      aria-label="Chart type"
    >
      {CHARTS.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-label={option.label}
            aria-checked={selected}
            hitSlop={{ top: 4, bottom: 4 }}
            className={cn(
              'h-9 w-11 items-center justify-center rounded-[9px]',
              selected && 'bg-segment-active',
            )}
            style={selected ? shadows.segment : undefined}
            onPress={() => onChange(option.value)}
          >
            <Icon
              name={option.icon}
              size={18}
              strokeWidth={1.9}
              tone={selected ? 'primary' : 'muted-foreground'}
            />
          </Pressable>
        )
      })}
    </View>
  )
}

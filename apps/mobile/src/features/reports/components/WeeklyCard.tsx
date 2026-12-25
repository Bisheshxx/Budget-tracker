import { formatMoney } from '@budget/domain/lib/money'
import { View } from 'react-native'
import type { WeekSlice } from '@budget/domain/types/report.type'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { weekBars } from '@/features/reports/utils/report-screen.util'
import { cn } from '@/lib/utils'

const CHART_HEIGHT = 140

/** Income and spending side by side for each week of the window. */
export function WeeklyCard({
  weeks,
  currency,
  windowPhrase,
}: {
  weeks: WeekSlice[]
  currency: string
  windowPhrase: string
}) {
  return (
    <Card>
      <CardContent className="gap-4">
        <CardTitle>Week by week</CardTitle>
        <Text variant="muted">Income and spending {windowPhrase}.</Text>
        <View className="flex-row gap-2">
          {weekBars(weeks).map((week) => (
            <View
              key={week.key}
              className="flex-1 items-center gap-2"
              accessible
              aria-label={`${week.label}: income ${formatMoney(week.incomeCents, currency)}, spent ${formatMoney(week.expensesCents, currency)}`}
            >
              <View
                className="flex-row items-end gap-1"
                style={{ height: CHART_HEIGHT }}
              >
                <Bar share={week.income} className="bg-chart-2" />
                <Bar share={week.expenses} className="bg-chart-1" />
              </View>
              <Text className="text-xs text-muted-foreground">
                {week.label}
              </Text>
            </View>
          ))}
        </View>
        <View className="flex-row gap-4">
          <Legend className="bg-chart-2" label="Income" />
          <Legend className="bg-chart-1" label="Spent" />
        </View>
      </CardContent>
    </Card>
  )
}

function Bar({ share, className }: { share: number; className: string }) {
  return (
    <View
      className={cn('w-3 rounded-t', className)}
      style={{ height: Math.round(share * CHART_HEIGHT) }}
    />
  )
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <View className="flex-row items-center gap-2">
      <View className={cn('h-2.5 w-2.5 rounded-full', className)} />
      <Text className="text-xs text-muted-foreground">{label}</Text>
    </View>
  )
}

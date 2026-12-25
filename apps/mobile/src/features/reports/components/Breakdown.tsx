import { View } from 'react-native'
import type { ReportSlice } from '@/features/reports/hooks/use-report-slices'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'
import { Money } from '@/shared/components/Money'
import { ProgressBar } from '@/shared/components/ProgressBar'
import { SectionTitle } from '@/shared/components/SectionTitle'
import { CHANGE_CLASS, spendingChange } from '@/shared/utils/change.util'

/** Every category's spending, its share, and its change since last time. */
export function Breakdown({
  slices,
  currency,
}: {
  slices: ReportSlice[]
  currency: string
}) {
  return (
    <View className="gap-3">
      <SectionTitle title="Breakdown" />
      <Card className="px-[18px] py-1.5">
        {slices.map((slice, index) => (
          <BreakdownRow
            key={slice.key}
            slice={slice}
            currency={currency}
            divider={index < slices.length - 1}
          />
        ))}
      </Card>
    </View>
  )
}

function BreakdownRow({
  slice,
  currency,
  divider,
}: {
  slice: ReportSlice
  currency: string
  divider: boolean
}) {
  const change = spendingChange(slice.delta)
  return (
    <View
      className={cn(
        'gap-2 border-b py-3',
        divider ? 'border-border' : 'border-transparent',
      )}
    >
      <View className="flex-row items-center gap-2.5">
        <View
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: slice.color }}
        />
        <Text className="flex-1 font-semibold" numberOfLines={1}>
          {slice.name}
        </Text>
        <Money cents={slice.amountCents} currency={currency} />
        <Text variant="caption" className="w-[38px] text-right">
          {slice.percentLabel}
        </Text>
      </View>
      <View className="flex-row items-center gap-2.5">
        <View className="flex-1">
          <ProgressBar value={slice.share} color={slice.color} />
        </View>
        <Text
          className={cn(
            'w-[104px] text-right font-bold text-[12px]',
            CHANGE_CLASS[change.tone],
          )}
        >
          {change.compared ? `${change.text} vs last` : change.text}
        </Text>
      </View>
    </View>
  )
}

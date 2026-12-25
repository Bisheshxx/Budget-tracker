import { StyleSheet, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import type { ReportSlice } from '@/features/reports/hooks/use-report-slices'
import { Text } from '@/components/ui/text'
import {
  DONUT_CIRCUMFERENCE,
  DONUT_RADIUS,
} from '@/features/reports/hooks/use-report-slices'
import { useThemeColors } from '@/lib/use-theme-colors'
import { Money } from '@/shared/components/Money'

const SIZE = 140
const STROKE = 16
const CENTRE = SIZE / 2
const RING = {
  cx: CENTRE,
  cy: CENTRE,
  r: DONUT_RADIUS,
  fill: 'none',
  strokeWidth: STROKE,
}

/** Where the money went, as a ring with its legend. */
export function CategoryDonut({
  slices,
  spentCents,
  currency,
}: {
  slices: ReportSlice[]
  spentCents: number
  currency: string
}) {
  const colors = useThemeColors()
  if (slices.length === 0) {
    return <Text variant="muted">No spending in this window yet.</Text>
  }
  return (
    <View className="flex-row items-center gap-[18px]">
      <View style={{ width: SIZE, height: SIZE }}>
        <Svg width={SIZE} height={SIZE} aria-hidden>
          <Circle {...RING} stroke={colors.track} />
          {slices.map((slice) => (
            <Circle
              key={slice.key}
              {...RING}
              stroke={slice.color}
              strokeDasharray={[
                slice.length,
                DONUT_CIRCUMFERENCE - slice.length,
              ]}
              strokeDashoffset={-slice.offset}
              // Start at twelve o'clock.
              rotation={-90}
              origin={[CENTRE, CENTRE]}
            />
          ))}
        </Svg>
        <View
          style={StyleSheet.absoluteFill}
          className="items-center justify-center px-6"
        >
          <Money cents={spentCents} currency={currency} fit />
          <Text className="text-[12px] text-muted-foreground">spent</Text>
        </View>
      </View>
      <View className="flex-1 gap-2">
        {slices.map((slice) => (
          <View key={slice.key} className="flex-row items-center gap-2">
            <View
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: slice.color }}
            />
            <Text className="flex-1 text-[13px]" numberOfLines={1}>
              {slice.name}
            </Text>
            <Text variant="caption" className="font-bold">
              {slice.percentLabel}
            </Text>
          </View>
        ))}
      </View>
    </View>
  )
}

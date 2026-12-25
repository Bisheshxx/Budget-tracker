import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import type { ReportSlice } from '@/features/reports/hooks/use-report-slices'
import { Text } from '@/components/ui/text'
import {
  DONUT_CIRCUMFERENCE,
  DONUT_RADIUS,
} from '@/features/reports/hooks/use-report-slices'
import { sliceAt } from '@/features/reports/utils/report-screen.util'
import { cn } from '@/lib/utils'
import { useThemeColors } from '@/lib/use-theme-colors'
import { Money } from '@/shared/components/Money'
import { money } from '@/shared/utils/money-text.util'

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

/** Around the ring, a little wider than it is drawn, so it is easy to hit. */
const TOUCH_RING = {
  circumference: DONUT_CIRCUMFERENCE,
  inner: DONUT_RADIUS - STROKE,
  outer: SIZE / 2,
}

/** Where the money went, as a ring; pressing a slice or its name opens it. */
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
  const [openKey, setOpenKey] = useState<string | null>(null)
  const open = slices.find((slice) => slice.key === openKey)
  const toggle = (key: string | undefined) =>
    setOpenKey(key === undefined || key === openKey ? null : key)
  if (slices.length === 0) {
    return <Text variant="muted">No spending in this window yet.</Text>
  }
  return (
    <View className="flex-row items-center gap-[18px]">
      <Pressable
        // The names beside it do the same for screen readers.
        accessible={false}
        style={{ width: SIZE, height: SIZE }}
        onPress={({ nativeEvent: { locationX, locationY } }) =>
          toggle(
            sliceAt(
              slices,
              { x: locationX - CENTRE, y: locationY - CENTRE },
              TOUCH_RING,
            )?.key,
          )
        }
      >
        {/* Presses are measured from the ring's box, so nothing in it may
            take them. */}
        <View pointerEvents="none">
          <Svg width={SIZE} height={SIZE} aria-hidden>
            <Circle {...RING} stroke={colors.track} />
            {slices.map((slice) => (
              <Circle
                key={slice.key}
                {...RING}
                stroke={slice.color}
                strokeOpacity={open && slice !== open ? 0.3 : 1}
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
        </View>
        <View
          style={StyleSheet.absoluteFill}
          className="items-center justify-center px-6"
          pointerEvents="none"
        >
          <Money
            cents={open?.amountCents ?? spentCents}
            currency={currency}
            fit
          />
          <Text className="text-[12px] text-muted-foreground" numberOfLines={1}>
            {open?.name ?? 'spent'}
          </Text>
        </View>
      </Pressable>
      <View className="flex-1">
        {slices.map((slice) => (
          <Pressable
            key={slice.key}
            role="button"
            aria-label={`${slice.name}: ${money(slice.amountCents, currency)}, ${slice.percentLabel}`}
            aria-expanded={slice === open}
            className={cn(
              'flex-row items-center gap-2 py-1',
              open && slice !== open && 'opacity-40',
            )}
            onPress={() => toggle(slice.key)}
          >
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
          </Pressable>
        ))}
      </View>
    </View>
  )
}

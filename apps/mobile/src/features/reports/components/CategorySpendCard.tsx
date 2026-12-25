import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { useColorScheme } from 'nativewind'
import { View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import type { CategorySpend } from '@budget/domain/types/transaction.type'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { donutSlices } from '@/features/reports/utils/report-screen.util'
import { categoryColor, themeColors } from '@/lib/theme'
import { CategoryDot } from '@/shared/components/CategoryDot'
import { Money } from '@/shared/components/Money'

const SIZE = 180
const STROKE = 26
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/** Where the money went: a donut, and the same figures as a list. */
export function CategorySpendCard({
  breakdown,
  currency,
  windowPhrase,
}: {
  breakdown: CategorySpend[]
  currency: string
  windowPhrase: string
}) {
  const { categoryFor } = useCategoryLookup()
  const { colorScheme } = useColorScheme()
  const slices = donutSlices(breakdown, CIRCUMFERENCE)
  const fallback = themeColors(colorScheme)['category-gray']

  return (
    <Card>
      <CardContent className="gap-4">
        <CardTitle>Spending by category</CardTitle>
        {slices.length === 0 ? (
          <Text variant="muted">No expenses yet {windowPhrase}.</Text>
        ) : (
          <View className="items-center py-2" aria-hidden>
            <Svg width={SIZE} height={SIZE}>
              {slices.map((slice) => (
                <Circle
                  key={slice.key}
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke={
                    categoryColor(
                      categoryFor(slice.categoryId)?.colorHex,
                      colorScheme,
                    ) ?? fallback
                  }
                  strokeWidth={STROKE}
                  strokeDasharray={[slice.length, CIRCUMFERENCE - slice.length]}
                  strokeDashoffset={-slice.offset}
                  // Start at twelve o'clock.
                  rotation={-90}
                  origin={[SIZE / 2, SIZE / 2]}
                />
              ))}
            </Svg>
          </View>
        )}
        {slices.map((slice) => {
          const category = categoryFor(slice.categoryId)
          return (
            <View key={slice.key} className="flex-row items-center gap-3">
              <CategoryDot colorHex={category?.colorHex} />
              <Text className="flex-1" numberOfLines={1}>
                {category?.name ?? 'Uncategorized'}
              </Text>
              <Text variant="muted">{slice.percentLabel}</Text>
              <Money cents={slice.amountCents} currency={currency} />
            </View>
          )
        })}
      </CardContent>
    </Card>
  )
}

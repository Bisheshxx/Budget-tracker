import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { useColorScheme } from 'nativewind'
import type { PeriodReport } from '@budget/domain/types/report.type'
import { donutSlices } from '@/features/reports/utils/report-screen.util'
import { categoryColor, themeColors } from '@/lib/theme'

/** The donut's middle radius. */
export const DONUT_RADIUS = 56
export const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS

/** The spending by category, each with its name, colour, slice and change. */
export function useReportSlices(report: PeriodReport) {
  const { categoryFor } = useCategoryLookup()
  const { colorScheme } = useColorScheme()
  const fallback = themeColors(colorScheme)['category-gray']
  const { byCategory } = report.comparison

  return donutSlices(report.currentByCategory, DONUT_CIRCUMFERENCE).map(
    (slice) => {
      const category = categoryFor(slice.categoryId)
      return {
        ...slice,
        name: category?.name ?? 'Uncategorized',
        color: categoryColor(category?.colorHex, colorScheme) ?? fallback,
        delta: byCategory.find((d) => d.categoryId === slice.categoryId),
      }
    },
  )
}

export type ReportSlice = ReturnType<typeof useReportSlices>[number]

import { defaultLocaleWeekStartDay } from '@budget/domain/lib/period'
import { useHasTrend } from '@budget/ledger/reports/use-has-trend'
import { useReports } from '@budget/ledger/reports/use-reports'
import { useState } from 'react'
import type { PeriodRange } from '@budget/domain/lib/period'
import type {
  PeriodReport,
  ReportView as ReportViewName,
} from '@budget/domain/types/report.type'
import type { Range } from '@budget/domain/utils/range.util'
import { Text } from '@/components/ui/text'
import { Breakdown } from '@/features/reports/components/Breakdown'
import { ChartCard } from '@/features/reports/components/ChartCard'
import { RangeSheet } from '@/features/reports/components/RangeSheet'
import { ReportSkeleton } from '@/features/reports/components/ReportSkeleton'
import { ReportTotals } from '@/features/reports/components/ReportTotals'
import { useReportSlices } from '@/features/reports/hooks/use-report-slices'
import {
  defaultCustomRange,
  reportWindow,
} from '@/features/reports/utils/report-screen.util'
import { Chip } from '@/shared/components/Chip'
import { LoadError } from '@/shared/components/ErrorState'
import { Icon } from '@/shared/components/Icon'
import { shortPeriod } from '@/shared/utils/date-text.util'
import { useLedgerSettings } from '@/shared/hooks/use-ledger-settings'

/** Opens the entries of one category (null: none) over some days. */
export type OpenCategory = (
  categoryId: string | null,
  days: PeriodRange,
) => void

/** The report for one view of the active Household. */
export function ReportView({
  view,
  choosing,
  onChoosingChange,
  onOpenCategory,
}: {
  view: ReportViewName
  /** The Custom view's days are being chosen. */
  choosing: boolean
  onChoosingChange: (choosing: boolean) => void
  onOpenCategory: OpenCategory
}) {
  const { currency, periodStartDay, today } = useLedgerSettings()
  // Unset until a day is picked, so the default follows the Household's today.
  const [picked, setPicked] = useState<Range | null>(null)
  const custom = picked ?? defaultCustomRange(today)
  const { report, isError } = useReports(view, custom)
  const hasTrend = useHasTrend(view, custom)
  const { heading, days } = reportWindow(view, {
    today,
    periodStartDay: periodStartDay,
    weekStartDay: defaultLocaleWeekStartDay(),
    custom,
  })
  const range = shortPeriod(days)

  return (
    <>
      {report ? (
        <>
          <ReportTotals
            heading={heading}
            currency={currency}
            comparison={report.comparison}
            hasTrend={hasTrend}
          >
            {view === 'custom' ? (
              <Chip
                className="mt-1 self-start"
                label={`${range} · Change`}
                selected={false}
                onPress={() => onChoosingChange(true)}
                icon={() => (
                  <Icon name="calendar" size={16} strokeWidth={1.8} />
                )}
              />
            ) : (
              <Text variant="caption">
                {hasTrend ? `${range} · vs the previous one` : range}
              </Text>
            )}
          </ReportTotals>
          <ReportBody
            report={report}
            currency={currency}
            hasTrend={hasTrend}
            week={view === 'calendar-week' ? days : null}
            onOpenCategory={(categoryId) => onOpenCategory(categoryId, days)}
          />
        </>
      ) : isError ? (
        <LoadError />
      ) : (
        <ReportSkeleton />
      )}
      <RangeSheet
        open={choosing}
        range={custom}
        today={today}
        onChange={setPicked}
        onClose={() => onChoosingChange(false)}
      />
    </>
  )
}

function ReportBody({
  report,
  currency,
  hasTrend,
  week,
  onOpenCategory,
}: {
  report: PeriodReport
  currency: string
  hasTrend: boolean
  /** The days of the Week view, which charts days; null for the others. */
  week: PeriodRange | null
  onOpenCategory: (categoryId: string | null) => void
}) {
  const slices = useReportSlices(report)
  return (
    <>
      <ChartCard
        weeks={report.weeks}
        week={week}
        slices={slices}
        spentCents={report.comparison.expenses.currentCents}
        currency={currency}
      />
      {slices.length > 0 ? (
        <Breakdown
          slices={slices}
          currency={currency}
          hasTrend={hasTrend}
          onOpen={onOpenCategory}
        />
      ) : null}
    </>
  )
}

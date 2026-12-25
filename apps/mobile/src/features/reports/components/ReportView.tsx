import { defaultLocaleWeekStartDay } from '@budget/domain/lib/period'
import { useReports } from '@budget/ledger/reports/use-reports'
import { useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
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
import { ReportTotals } from '@/features/reports/components/ReportTotals'
import { useReportSlices } from '@/features/reports/hooks/use-report-slices'
import {
  defaultCustomRange,
  reportWindow,
} from '@/features/reports/utils/report-screen.util'
import { Chip } from '@/shared/components/Chip'
import { Icon } from '@/shared/components/Icon'
import { shortPeriod } from '@/shared/utils/date-text.util'
import { useLedgerSettings } from '@/shared/hooks/use-ledger-settings'

/** The report for one view of the active Household. */
export function ReportView({ view }: { view: ReportViewName }) {
  const { currency, periodStartDay, today } = useLedgerSettings()
  // Unset until a day is picked, so the default follows the Household's today.
  const [picked, setPicked] = useState<Range | null>(null)
  const [choosing, setChoosing] = useState(false)
  const custom = picked ?? defaultCustomRange(today)
  const { report, isError } = useReports(view, custom)
  const { heading, days } = reportWindow(view, {
    today,
    periodStartDay: periodStartDay,
    weekStartDay: defaultLocaleWeekStartDay(),
    custom,
  })
  const range = shortPeriod(days)

  return (
    <>
      <ReportTotals
        heading={heading}
        currency={currency}
        comparison={report?.comparison ?? null}
      >
        {view === 'custom' ? (
          <Chip
            className="mt-1 self-start"
            label={`${range} · Change`}
            selected={false}
            onPress={() => setChoosing(true)}
            icon={() => <Icon name="calendar" size={16} strokeWidth={1.8} />}
          />
        ) : (
          <Text variant="caption">{range} · vs the previous one</Text>
        )}
      </ReportTotals>
      {report ? (
        <ReportBody
          report={report}
          currency={currency}
          week={view === 'calendar-week' ? days : null}
        />
      ) : (
        <NoReport isError={isError} />
      )}
      <RangeSheet
        open={choosing}
        range={custom}
        today={today}
        onChange={setPicked}
        onClose={() => setChoosing(false)}
      />
    </>
  )
}

function NoReport({ isError }: { isError: boolean }) {
  return isError ? (
    <Text variant="muted">Couldn't load your reports. Pull to try again.</Text>
  ) : (
    <View className="py-12">
      <ActivityIndicator />
    </View>
  )
}

function ReportBody({
  report,
  currency,
  week,
}: {
  report: PeriodReport
  currency: string
  /** The days of the Week view, which charts days; null for the others. */
  week: PeriodRange | null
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
        <Breakdown slices={slices} currency={currency} />
      ) : null}
    </>
  )
}

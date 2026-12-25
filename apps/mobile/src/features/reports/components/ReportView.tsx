import { REPORT_WINDOW_PHRASE } from '@budget/ledger/reports/report.util'
import { useReports } from '@budget/ledger/reports/use-reports'
import { useLedger } from '@budget/ledger/use-ledger'
import { ActivityIndicator } from 'react-native'
import type { ReportView as View } from '@budget/domain/types/report.type'
import type { Range } from '@budget/domain/utils/range.util'
import { Text } from '@/components/ui/text'
import { CategorySpendCard } from '@/features/reports/components/CategorySpendCard'
import {
  CategoryChanges,
  ComparisonCards,
} from '@/features/reports/components/ComparisonCards'
import { WeeklyCard } from '@/features/reports/components/WeeklyCard'

/** The report for one view of the active Household. */
export function ReportView({ view, range }: { view: View; range: Range }) {
  const { report, isError } = useReports(view, range)
  const { ledger } = useLedger()
  const currency = ledger?.currency ?? 'USD'
  const windowPhrase = REPORT_WINDOW_PHRASE[view]

  if (isError) {
    return (
      <Text variant="muted">
        Couldn't load your reports. Pull to try again.
      </Text>
    )
  }
  if (!report) return <ActivityIndicator className="py-12" />

  return (
    <>
      <ComparisonCards comparison={report.comparison} currency={currency} />
      <WeeklyCard
        weeks={report.weeks}
        currency={currency}
        windowPhrase={windowPhrase}
      />
      <CategorySpendCard
        breakdown={report.currentByCategory}
        currency={currency}
        windowPhrase={windowPhrase}
      />
      <CategoryChanges
        deltas={report.comparison.byCategory}
        currency={currency}
      />
    </>
  )
}

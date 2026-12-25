import { useLedger } from '@budget/ledger/use-ledger'
import { useState } from 'react'
import type { ReportView as View } from '@budget/domain/types/report.type'
import type { Range } from '@budget/domain/utils/range.util'
import { HouseholdSwitcher } from '@/features/households/components/HouseholdSwitcher'
import { RangeFields } from '@/features/reports/components/RangeFields'
import { ReportView } from '@/features/reports/components/ReportView'
import { defaultCustomRange } from '@/features/reports/utils/report-screen.util'
import { Screen } from '@/shared/components/Screen'
import { Segmented } from '@/shared/components/Segmented'

const VIEWS: { value: View; label: string }[] = [
  { value: 'period', label: 'Period' },
  { value: 'calendar-month', label: 'Month' },
  { value: 'calendar-week', label: 'Week' },
  { value: 'custom', label: 'Custom' },
]

export default function ReportsScreen() {
  const { today } = useLedger()
  const [view, setView] = useState<View>('period')
  // Unset until a day is picked, so the default follows the Household's today.
  const [picked, setPicked] = useState<Range | null>(null)
  const range = picked ?? defaultCustomRange(today)

  return (
    <Screen title="Reports">
      <HouseholdSwitcher />
      <Segmented options={VIEWS} value={view} onChange={setView} />
      {view === 'custom' ? (
        <RangeFields range={range} today={today} onChange={setPicked} />
      ) : null}
      <ReportView view={view} range={range} />
    </Screen>
  )
}

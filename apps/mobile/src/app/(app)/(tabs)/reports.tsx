import { useState } from 'react'
import type { ReportView as View } from '@budget/domain/types/report.type'
import { HouseholdPill } from '@/features/households/components/HouseholdPill'
import { ReportView } from '@/features/reports/components/ReportView'
import { Screen } from '@/shared/components/Screen'
import { ScreenHeader } from '@/shared/components/ScreenHeader'
import { Segmented } from '@/shared/components/Segmented'

const VIEWS: { value: View; label: string }[] = [
  { value: 'period', label: 'Period' },
  { value: 'calendar-month', label: 'Month' },
  { value: 'calendar-week', label: 'Week' },
  { value: 'custom', label: 'Custom' },
]

export default function ReportsScreen() {
  const [view, setView] = useState<View>('period')
  return (
    <Screen gap={20}>
      <ScreenHeader title="Reports">
        <HouseholdPill />
      </ScreenHeader>
      <Segmented
        label="Report window"
        options={VIEWS}
        value={view}
        onChange={setView}
      />
      <ReportView view={view} />
    </Screen>
  )
}

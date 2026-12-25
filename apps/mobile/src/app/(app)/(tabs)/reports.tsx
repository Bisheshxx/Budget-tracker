import { useState } from 'react'
import type { ReportView as View } from '@budget/domain/types/report.type'
import { HouseholdPill } from '@/features/households/components/HouseholdPill'
import { ReportView } from '@/features/reports/components/ReportView'
import { useOpenCategory } from '@/features/transactions/hooks/use-category-filter'
import { Fab } from '@/shared/components/Fab'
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
  const [choosing, setChoosing] = useState(false)
  const openCategory = useOpenCategory()
  return (
    <Screen
      gap={20}
      fab={
        <Fab
          icon="calendar"
          label="Choose dates"
          onPress={() => {
            setView('custom')
            setChoosing(true)
          }}
        />
      }
    >
      <ScreenHeader title="Reports">
        <HouseholdPill />
      </ScreenHeader>
      <Segmented
        label="Report window"
        options={VIEWS}
        value={view}
        onChange={setView}
      />
      <ReportView
        view={view}
        choosing={choosing}
        onChoosingChange={setChoosing}
        onOpenCategory={openCategory}
      />
    </Screen>
  )
}

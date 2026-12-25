import { deviceTimeZone } from '@budget/domain/lib/period'
import { ordinal } from '@budget/domain/utils/ordinal.util'
import { useState } from 'react'
import type { CurrencyCode } from '@/shared/constants/currency.constant'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { showError } from '@/lib/notify-error'
import { showToast } from '@/lib/toast-store'
import { CurrencyList } from '@/shared/components/CurrencyList'
import { DayGrid } from '@/shared/components/DayGrid'
import { PeriodRunCard } from '@/shared/components/PeriodRunCard'
import { PreferenceRow } from '@/shared/components/PreferenceRow'
import { Sheet, SheetHeader, useCloseSheet } from '@/shared/components/Sheet'
import { TimeZoneList } from '@/shared/components/TimeZoneList'
import { zoneCity } from '@/shared/utils/time-zone-search.util'

interface LedgerSettings {
  currency: CurrencyCode
  periodStartDay: number
  timeZone: string
}

interface LedgerPreferencesProps {
  settings: LedgerSettings
  /** The Household's name, for the copy. */
  name: string
  onSave: (change: Partial<LedgerSettings>) => Promise<void>
}

type Open = 'currency' | 'period' | 'timezone' | null

const LABELS: Record<NonNullable<Open>, string> = {
  currency: 'Currency',
  period: 'Period starts on',
  timezone: 'Time zone',
}

/**
 * A Household's currency, Period and time zone, as the rows of a card. Each
 * opens a sheet and is saved by itself.
 */
export function LedgerPreferences({
  hasMore = false,
  ...props
}: LedgerPreferencesProps & {
  /** Other rows follow in the same card. */
  hasMore?: boolean
}) {
  const [open, setOpen] = useState<Open>(null)
  const { currency, periodStartDay, timeZone } = props.settings
  return (
    <>
      <PreferenceRow
        icon="dollar"
        label={LABELS.currency}
        value={currency}
        divider
        onPress={() => setOpen('currency')}
      />
      <PreferenceRow
        icon="calendar"
        label={LABELS.period}
        value={`The ${ordinal(periodStartDay)}`}
        divider
        onPress={() => setOpen('period')}
      />
      <PreferenceRow
        icon="globe"
        label={LABELS.timezone}
        value={timeZone === deviceTimeZone() ? 'Device' : zoneCity(timeZone)}
        divider={hasMore}
        onPress={() => setOpen('timezone')}
      />
      <Sheet
        open={open !== null}
        label={open ? LABELS[open] : ''}
        onClose={() => setOpen(null)}
      >
        {open === 'currency' ? <CurrencySheet {...props} /> : null}
        {open === 'period' ? <PeriodSheet {...props} /> : null}
        {open === 'timezone' ? <TimeZoneSheet {...props} /> : null}
      </Sheet>
    </>
  )
}

/** Shows a pick at once, saves it, and takes it back if that fails. */
function usePick<T>(saved: T, save: (value: T) => Promise<void>) {
  const [picked, setPicked] = useState<T | null>(null)
  const pick = async (value: T, done: string): Promise<boolean> => {
    setPicked(value)
    try {
      await save(value)
      showToast(done)
      return true
    } catch (err) {
      setPicked(null)
      showError(err, 'Could not save that')
      return false
    }
  }
  return { value: picked ?? saved, pick }
}

function CurrencySheet({ settings, name, onSave }: LedgerPreferencesProps) {
  const { value, pick } = usePick(settings.currency, (currency) =>
    onSave({ currency }),
  )
  return (
    <>
      <SheetHeader
        title={LABELS.currency}
        description={`Used for ${name}. Amounts already entered keep their numbers.`}
        closable={false}
      />
      <CurrencyList
        inSheet
        value={value}
        onChange={(code) => void pick(code, `${name} now uses ${code}`)}
      />
    </>
  )
}

function PeriodSheet({ settings, onSave }: LedgerPreferencesProps) {
  const close = useCloseSheet()
  const [day, setDay] = useState(settings.periodStartDay)
  const [saving, setSaving] = useState(false)

  const done = async () => {
    if (day === settings.periodStartDay) return close()
    setSaving(true)
    try {
      await onSave({ periodStartDay: day })
      showToast(`Period now starts on the ${ordinal(day)}`)
      close()
    } catch (err) {
      showError(err, 'Could not save that')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <SheetHeader title={LABELS.period} closable={false} />
      <PeriodRunCard flat startDay={day} />
      <DayGrid value={day} onChange={setDay} />
      <Button disabled={saving} onPress={() => void done()}>
        <Text>{saving ? 'Saving…' : 'Done'}</Text>
      </Button>
    </>
  )
}

function TimeZoneSheet({ settings, name, onSave }: LedgerPreferencesProps) {
  const close = useCloseSheet()
  const { value, pick } = usePick(settings.timeZone, (timeZone) =>
    onSave({ timeZone }),
  )
  const choose = async (zone: string) => {
    if (await pick(zone, `Time zone set to ${zoneCity(zone)}`)) close()
  }
  return (
    <>
      <SheetHeader
        title={LABELS.timezone}
        description={`Decides when "today" starts for ${name}, so a late-night coffee lands on the right day.`}
        closable={false}
      />
      <TimeZoneList value={value} onChange={(zone) => void choose(zone)} />
    </>
  )
}

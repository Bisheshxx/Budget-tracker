import { listTimeZones } from '@budget/ledger/households/time-zone.util'
import { deviceTimeZone } from '@budget/domain/lib/period'
import { useState } from 'react'
import { View } from 'react-native'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { SelectRow } from '@/shared/components/SelectRow'
import {
  matchTimeZones,
  suggestedZones,
  zoneCity,
  zoneOffset,
} from '@/shared/utils/time-zone-search.util'

/** Pick a time zone: the phone's own, a few others, or any by searching. */
export function TimeZoneList({
  value,
  onChange,
}: {
  value: string
  onChange: (timeZone: string) => void
}) {
  const [query, setQuery] = useState('')
  const device = deviceTimeZone()
  const searching = query.trim() !== ''
  const zones = searching
    ? matchTimeZones(listTimeZones([value, device]), query)
    : suggestedZones(value, device)

  return (
    <View className="gap-2">
      <Input
        aria-label="Search time zones"
        className="mb-1"
        value={query}
        onChangeText={setQuery}
        placeholder="Search for a city"
        autoCorrect={false}
      />
      <View className="gap-2" role="radiogroup" aria-label="Time zone">
        {zones.map((zone) => {
          const isDevice = zone === device
          return (
            <SelectRow
              key={zone}
              title={isDevice ? 'Device time zone' : zoneCity(zone)}
              subtitle={
                isDevice
                  ? `This phone is in ${zone}`
                  : `${zone} · ${zoneOffset(zone)}`
              }
              selected={zone === value}
              onPress={() => onChange(zone)}
            />
          )
        })}
      </View>
      {searching && zones.length === 0 ? (
        <Text variant="muted">No time zone matches that.</Text>
      ) : null}
    </View>
  )
}

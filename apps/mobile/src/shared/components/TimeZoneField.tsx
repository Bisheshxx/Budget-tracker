import {
  listTimeZones,
  timeZoneLabel,
} from '@budget/ledger/households/time-zone.util'
import { useMemo, useState } from 'react'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Text } from '@/components/ui/text'
import { matchTimeZones } from '@/shared/utils/time-zone-search.util'

/** The chosen time zone, with a search to change it. */
export function TimeZoneField({
  value,
  onChange,
  labelId,
}: {
  value: string
  onChange: (timeZone: string) => void
  labelId?: string
}) {
  const [query, setQuery] = useState('')
  const zones = useMemo(() => listTimeZones([value]), [value])
  const matches = matchTimeZones(zones, query)

  return (
    <View className="gap-2">
      <Text>{timeZoneLabel(value)}</Text>
      <Input
        aria-labelledby={labelId}
        value={query}
        onChangeText={setQuery}
        placeholder="Search a city to change it"
        autoCorrect={false}
      />
      {matches.map((zone) => (
        <Button
          key={zone}
          variant="outline"
          size="sm"
          className="self-start"
          onPress={() => {
            onChange(zone)
            setQuery('')
          }}
        >
          <Text>{timeZoneLabel(zone)}</Text>
        </Button>
      ))}
    </View>
  )
}

import {
  deltaPercentLabel,
  deltaTone,
} from '@budget/ledger/reports/report.util'
import { View } from 'react-native'
import type { Delta } from '@budget/domain/types/report.type'
import { Text } from '@/components/ui/text'
import { Money } from '@/shared/components/Money'

/** The change since the previous window, as an amount and a percentage. */
export function DeltaText({
  delta,
  currency,
  direction,
}: {
  delta: Delta
  currency: string
  direction: 'spend' | 'earn'
}) {
  if (delta.deltaCents === 0) return <Text variant="muted">No change</Text>
  return (
    <View className="flex-row flex-wrap items-baseline gap-x-1">
      <Money
        cents={delta.deltaCents}
        currency={currency}
        tone={deltaTone(delta, direction)}
        signed
        className="text-sm"
      />
      <Text variant="muted">({deltaPercentLabel(delta)})</Text>
    </View>
  )
}

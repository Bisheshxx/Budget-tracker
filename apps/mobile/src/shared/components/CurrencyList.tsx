import { View } from 'react-native'
import type { CurrencyCode } from '@/shared/constants/currency.constant'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'
import { IconCircle } from '@/shared/components/IconCircle'
import { SelectRow } from '@/shared/components/SelectRow'
import { CURRENCY_CHOICES } from '@/shared/constants/currency.constant'

/** Pick a currency: on the page itself, or `inSheet` on the grey rows. */
export function CurrencyList({
  value,
  onChange,
  inSheet = false,
}: {
  value: string
  onChange: (currency: CurrencyCode) => void
  inSheet?: boolean
}) {
  return (
    <View
      className={inSheet ? 'gap-2' : 'gap-2.5'}
      role="radiogroup"
      aria-label="Currency"
    >
      {CURRENCY_CHOICES.map(({ code, symbol, name }) => (
        <SelectRow
          key={code}
          className={inSheet ? 'py-2.5' : 'bg-card py-3'}
          leading={
            <IconCircle className={cn(inSheet && 'bg-card')}>
              <Text className="font-extrabold text-[16px]">{symbol}</Text>
            </IconCircle>
          }
          title={code}
          subtitle={name}
          selected={code === value}
          onPress={() => onChange(code)}
        />
      ))}
    </View>
  )
}

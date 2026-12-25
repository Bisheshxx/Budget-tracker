import { TextInput, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { useThemeColors } from '@/lib/use-theme-colors'
import { currencySymbol } from '@/shared/constants/currency.constant'
import { cleanAmount } from '@/shared/utils/amount-text.util'

/** The big amount at the top of the entry form. */
export function AmountInput({
  value,
  onChange,
  onBlur,
  currency,
}: {
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  currency: string
}) {
  const colors = useThemeColors()
  return (
    <View className="flex-row items-center justify-center gap-1 py-1.5">
      <Text className="font-bold text-[34px] text-muted-foreground">
        {currencySymbol(currency)}
      </Text>
      <TextInput
        aria-label="Amount"
        className="min-w-[200px] max-w-[270px] p-0 text-center font-extrabold text-[48px] tracking-[-1.5px] text-foreground"
        keyboardType="decimal-pad"
        placeholder="0.00"
        placeholderTextColor={colors['muted-foreground']}
        selectionColor={colors.primary}
        value={value}
        onChangeText={(text) => onChange(cleanAmount(text))}
        onBlur={onBlur}
      />
    </View>
  )
}

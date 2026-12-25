import { Switch, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { useThemeColors } from '@/lib/use-theme-colors'

/** A setting that is on or off, with what it does. */
export function SwitchRow({
  label,
  description,
  value,
  onChange,
  disabled = false,
}: {
  label: string
  description?: string
  value: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
}) {
  const colors = useThemeColors()
  return (
    <View className="flex-row items-center justify-between gap-4">
      <View className="flex-1 gap-0.5">
        <Text className="text-sm font-medium">{label}</Text>
        {description ? <Text variant="muted">{description}</Text> : null}
      </View>
      <Switch
        aria-label={label}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ true: colors.primary, false: colors.track }}
      />
    </View>
  )
}

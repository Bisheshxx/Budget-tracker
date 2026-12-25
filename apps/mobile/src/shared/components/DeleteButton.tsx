import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { Icon } from '@/shared/components/Icon'

/** The outlined red button that removes what a sheet shows. */
export function DeleteButton({
  label,
  disabled,
  className,
  onPress,
}: {
  label: string
  disabled?: boolean
  className?: string
  onPress: () => void
}) {
  return (
    <Button
      variant="outline"
      className={className}
      disabled={disabled}
      onPress={onPress}
    >
      <Icon name="trash" size={18} tone="expense" />
      <Text className="text-expense">{label}</Text>
    </Button>
  )
}

import { Plus } from 'lucide-react-native'
import { Button } from '@/components/ui/button'
import { useThemeColors } from '@/lib/use-theme-colors'

/** The round + in a screen's header. */
export function AddButton({
  label,
  onPress,
}: {
  label: string
  onPress: () => void
}) {
  const colors = useThemeColors()
  return (
    <Button size="icon" aria-label={label} onPress={onPress}>
      <Plus size={20} color={colors.background} />
    </Button>
  )
}

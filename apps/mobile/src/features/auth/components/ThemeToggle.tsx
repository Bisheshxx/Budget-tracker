import { useServices } from '@budget/ledger/services-context'
import { useColorScheme } from 'nativewind'
import { Button } from '@/components/ui/button'
import { setAppearance } from '@/lib/appearance'
import { Icon } from '@/shared/components/Icon'

/** Light or dark, before there are any settings to change it in. */
export function ThemeToggle() {
  const { preferences } = useServices()
  const { colorScheme } = useColorScheme()
  const next = colorScheme === 'dark' ? 'light' : 'dark'
  return (
    <Button
      variant="round"
      aria-label={`Switch to ${next} mode`}
      onPress={() => setAppearance(preferences, next)}
    >
      <Icon name={next === 'light' ? 'sun' : 'moon'} />
    </Button>
  )
}

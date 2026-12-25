import { useHouseholds } from '@budget/ledger/households/use-households'
import { ScrollView } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

// Which ledger the app shows: Personal or a group. Hidden when the user has
// only their Personal household. The choice is remembered on this device.
export function HouseholdSwitcher() {
  const { households, active, setActive } = useHouseholds()
  if (households.length < 2) return null

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2"
    >
      {households.map((household) => (
        <Button
          key={household.id}
          size="sm"
          variant={household.id === active?.id ? 'default' : 'outline'}
          onPress={() => setActive(household.id)}
          aria-selected={household.id === active?.id}
        >
          <Text>{household.name}</Text>
        </Button>
      ))}
    </ScrollView>
  )
}
